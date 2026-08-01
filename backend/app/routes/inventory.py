import datetime
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import InventoryBatch, Medicine, Facility, ExpiryAlert, User, Message, AuditLog
from app.schemas import InventoryBatchCreate, InventoryBatchOut, ExpiryAlertOut, MedicineOut
from app.auth import get_current_user
from app.services.scheduler import check_expiring_batches_and_alert
from pydantic import BaseModel

class DecreasePayload(BaseModel):
    quantity: int

router = APIRouter(prefix="/api/inventory", tags=["Inventory"])

@router.get("/medicines", response_model=List[MedicineOut])
def get_medicines(db: Session = Depends(get_db)):
    return db.query(Medicine).all()

@router.get("/batches", response_model=List[InventoryBatchOut])
def get_inventory_batches(
    facility_id: Optional[int] = Query(None),
    status: Optional[str] = Query(None),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    query = db.query(InventoryBatch)
    
    # If store manager, default filter by user's facility if not specified
    if current_user.role == "Store Manager" and current_user.facility_id and not facility_id:
        query = query.filter(InventoryBatch.facility_id == current_user.facility_id)
    elif facility_id:
        query = query.filter(InventoryBatch.facility_id == facility_id)

    if status:
        query = query.filter(InventoryBatch.status == status)

    batches = query.all()
    today = datetime.date.today()
    results = []

    for b in batches:
        days_left = (b.expiry_date - today).days
        med = db.query(Medicine).filter(Medicine.id == b.medicine_id).first()
        fac = db.query(Facility).filter(Facility.id == b.facility_id).first()

        results.append(InventoryBatchOut(
            id=b.id,
            facility_id=b.facility_id,
            medicine_id=b.medicine_id,
            batch_no=b.batch_no,
            quantity=b.quantity,
            expiry_date=b.expiry_date,
            status=b.status,
            days_to_expiry=days_left,
            medicine_name=med.name if med else "Unknown",
            category=med.category if med else "General",
            unit=med.unit if med else "Units",
            facility_name=fac.name if fac else "Unknown Facility"
        ))

    # Sort by expiry date ascending
    results.sort(key=lambda x: x.expiry_date)
    return results

@router.post("/batches", response_model=InventoryBatchOut)
def create_inventory_batch(
    payload: InventoryBatchCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    today = datetime.date.today()
    days_left = (payload.expiry_date - today).days
    
    status_str = "Active"
    if days_left <= 0:
        status_str = "Expired"
    elif days_left <= 90:
        status_str = "Near Expiry"

    batch = InventoryBatch(
        facility_id=payload.facility_id,
        medicine_id=payload.medicine_id,
        batch_no=payload.batch_no,
        quantity=payload.quantity,
        expiry_date=payload.expiry_date,
        status=status_str
    )
    db.add(batch)
    db.commit()
    db.refresh(batch)

    # Automatically scan for alerts & redistribution possibilities
    check_expiring_batches_and_alert(db)

    med = db.query(Medicine).filter(Medicine.id == batch.medicine_id).first()
    fac = db.query(Facility).filter(Facility.id == batch.facility_id).first()

    return InventoryBatchOut(
        id=batch.id,
        facility_id=batch.facility_id,
        medicine_id=batch.medicine_id,
        batch_no=batch.batch_no,
        quantity=batch.quantity,
        expiry_date=batch.expiry_date,
        status=batch.status,
        days_to_expiry=days_left,
        medicine_name=med.name if med else "Unknown",
        category=med.category if med else "General",
        unit=med.unit if med else "Units",
        facility_name=fac.name if fac else "Unknown Facility"
    )

@router.post("/batches/{batch_id}/decrease", response_model=InventoryBatchOut)
def decrease_inventory_batch(
    batch_id: int,
    payload: DecreasePayload,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    batch = db.query(InventoryBatch).filter(InventoryBatch.id == batch_id).first()
    if not batch:
        raise HTTPException(status_code=404, detail="Batch not found")

    if payload.quantity > batch.quantity:
        raise HTTPException(status_code=400, detail="Cannot decrease more than available stock")

    # Check total stock for this medicine at the facility
    all_batches = db.query(InventoryBatch).filter(
        InventoryBatch.facility_id == batch.facility_id,
        InventoryBatch.medicine_id == batch.medicine_id,
        InventoryBatch.status != "Expired"
    ).all()
    total_stock = sum(b.quantity for b in all_batches)
    
    if total_stock - payload.quantity < 100:
        raise HTTPException(status_code=400, detail="Hospital cannot have less than 100 units of any medicine")

    batch.quantity -= payload.quantity
    
    # Auto status update
    if batch.quantity <= 0:
        batch.quantity = 0

    db.commit()
    db.refresh(batch)
    
    fac = db.query(Facility).filter(Facility.id == batch.facility_id).first()
    med = db.query(Medicine).filter(Medicine.id == batch.medicine_id).first()

    # Log the consumption
    if fac and med:
        log = AuditLog(
            district=fac.district,
            facility_name=fac.name,
            action="dispensed",
            details=f"Dispensed {payload.quantity} units of {med.name} (Batch {batch.batch_no})"
        )
        db.add(log)
        
        # Check if this brings total stock below min threshold
        all_batches_of_med = db.query(InventoryBatch).filter(
            InventoryBatch.facility_id == fac.id,
            InventoryBatch.medicine_id == med.id,
            InventoryBatch.quantity > 0,
            InventoryBatch.status != "Expired"
        ).all()
        total_med_stock = sum(b.quantity for b in all_batches_of_med)
        
        if total_med_stock < fac.min_stock_threshold:
            # Broadcast a shortage message to the district
            msg = Message(
                sender_id=current_user.id,
                district=fac.district,
                content=f"URGENT: {fac.name} is running critically low on {med.name} ({total_med_stock} units remaining). Requesting immediate restock or transfer."
            )
            db.add(msg)
            
    db.commit()

    today = datetime.date.today()
    days_left = (batch.expiry_date - today).days

    return InventoryBatchOut(
        id=batch.id,
        facility_id=batch.facility_id,
        medicine_id=batch.medicine_id,
        batch_no=batch.batch_no,
        quantity=batch.quantity,
        expiry_date=batch.expiry_date,
        status=batch.status,
        days_to_expiry=days_left,
        medicine_name=med.name if med else "Unknown",
        category=med.category if med else "General",
        unit=med.unit if med else "Units",
        facility_name=fac.name if fac else "Unknown Facility"
    )

@router.get("/alerts")
def get_expiry_alerts(facility_id: Optional[int] = Query(None), db: Session = Depends(get_db)):
    query = db.query(ExpiryAlert).join(InventoryBatch)
    if facility_id:
        query = query.filter(InventoryBatch.facility_id == facility_id)
    
    alerts = query.order_by(ExpiryAlert.triggered_at.desc()).all()
    today = datetime.date.today()
    res = []
    
    for a in alerts:
        b = a.batch
        med = db.query(Medicine).filter(Medicine.id == b.medicine_id).first() if b else None
        fac = db.query(Facility).filter(Facility.id == b.facility_id).first() if b else None
        res.append({
            "id": a.id,
            "alert_level": a.alert_level,
            "triggered_at": a.triggered_at,
            "batch_no": b.batch_no if b else None,
            "quantity": b.quantity if b else 0,
            "expiry_date": b.expiry_date if b else None,
            "days_to_expiry": (b.expiry_date - today).days if b else 0,
            "medicine_name": med.name if med else "Unknown",
            "facility_name": fac.name if fac else "Unknown"
        })
    return res

@router.post("/scan-expiry")
def trigger_expiry_scan(db: Session = Depends(get_db)):
    check_expiring_batches_and_alert(db)
    return {"message": "Expiry check and redistribution scan executed successfully"}

@router.get("/district-network")
def get_district_network(district: str, db: Session = Depends(get_db)):
    # Returns all facilities in the district with their current stock and shortages
    facilities = db.query(Facility).filter(Facility.district == district).all()
    network_data = []
    
    today = datetime.date.today()
    
    for fac in facilities:
        batches = db.query(InventoryBatch).filter(
            InventoryBatch.facility_id == fac.id,
            InventoryBatch.status != "Expired"
        ).all()
        
        # Calculate shortages
        shortages = []
        medicines = db.query(Medicine).all()
        for med in medicines:
            total_qty = sum([b.quantity for b in batches if b.medicine_id == med.id])
            if total_qty < fac.min_stock_threshold:
                shortages.append({
                    "medicine_name": med.name,
                    "category": med.category,
                    "deficit": fac.min_stock_threshold - total_qty,
                    "urgency": "Critical" if total_qty == 0 else "High"
                })
        
        # Calculate surplus/available stock
        available_stock = []
        for b in batches:
            days_left = (b.expiry_date - today).days
                
            med = next((m for m in medicines if m.id == b.medicine_id), None)
            if med:
                available_stock.append({
                    "batch_id": b.id,
                    "medicine_id": med.id,
                    "medicine_name": med.name,
                    "batch_no": b.batch_no,
                    "quantity": b.quantity,
                    "days_to_expiry": days_left
                })
                
        network_data.append({
            "facility_id": fac.id,
            "facility_name": fac.name,
            "facility_type": fac.type,
            "shortages": shortages,
            "available_stock": available_stock
        })
        
    return network_data
