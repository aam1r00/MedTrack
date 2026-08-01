import datetime
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from sqlalchemy import func
from app.database import get_db
from app.models import Facility, InventoryBatch, Medicine, ExpiryAlert, RedistributionRequest

router = APIRouter(prefix="/api/dashboard", tags=["Dashboard"])

@router.get("/district-summary")
def get_district_summary(district: str = Query("Rampur District"), db: Session = Depends(get_db)):
    facilities = db.query(Facility).filter(Facility.district == district).all()
    facility_ids = [f.id for f in facilities]

    today = datetime.date.today()
    ninety_days = today + datetime.timedelta(days=90)

    # All active batches in district
    batches = db.query(InventoryBatch).filter(InventoryBatch.facility_id.in_(facility_ids)).all()

    total_stock_count = sum([b.quantity for b in batches if b.status != "Expired"])
    
    # Calculate stock monetary value
    total_stock_value = 0.0
    near_expiry_count = 0
    near_expiry_value = 0.0

    for b in batches:
        if b.status == "Expired":
            continue
        med = db.query(Medicine).filter(Medicine.id == b.medicine_id).first()
        cost = med.unit_cost if med else 10.0
        val = b.quantity * cost
        total_stock_value += val

        if b.expiry_date <= ninety_days:
            near_expiry_count += b.quantity
            near_expiry_value += val

    # Redistribution statistics
    completed_transfers = db.query(RedistributionRequest).filter(
        RedistributionRequest.source_facility_id.in_(facility_ids),
        RedistributionRequest.status == "Completed"
    ).all()

    total_redistributed_qty = sum([r.quantity for r in completed_transfers])
    
    # Estimate waste prevented value
    saved_val = 0.0
    for r in completed_transfers:
        b = db.query(InventoryBatch).filter(InventoryBatch.id == r.batch_id).first()
        med = db.query(Medicine).filter(Medicine.id == b.medicine_id).first() if b else None
        cost = med.unit_cost if med else 10.0
        saved_val += r.quantity * cost

    pending_transfers_count = db.query(RedistributionRequest).filter(
        RedistributionRequest.source_facility_id.in_(facility_ids),
        RedistributionRequest.status.in_(["Pending", "Approved"])
    ).count()

    total_alerts_count = db.query(ExpiryAlert).join(InventoryBatch).filter(
        InventoryBatch.facility_id.in_(facility_ids)
    ).count()

    # Calculate waste prevention rate
    denom = (near_expiry_count + total_redistributed_qty) or 1
    waste_prevented_rate = round((total_redistributed_qty / denom) * 100, 1)

    # Facility breakdown matrix
    facility_matrix = []
    for f in facilities:
        fac_batches = [b for b in batches if b.facility_id == f.id and b.status != "Expired"]
        fac_stock = sum([b.quantity for b in fac_batches])
        fac_near_expiry = sum([b.quantity for b in fac_batches if b.expiry_date <= ninety_days])
        
        fac_alerts = db.query(ExpiryAlert).join(InventoryBatch).filter(
            InventoryBatch.facility_id == f.id
        ).count()

        facility_matrix.append({
            "id": f.id,
            "name": f.name,
            "type": f.type,
            "total_stock": fac_stock,
            "near_expiry_stock": fac_near_expiry,
            "alert_count": fac_alerts,
            "min_stock_threshold": f.min_stock_threshold
        })

    return {
        "district": district,
        "total_facilities": len(facilities),
        "total_stock_count": total_stock_count,
        "total_stock_value": round(total_stock_value, 2),
        "near_expiry_count": near_expiry_count,
        "near_expiry_value": round(near_expiry_value, 2),
        "total_alerts_count": total_alerts_count,
        "total_redistributed_qty": total_redistributed_qty,
        "waste_prevented_value": round(saved_val, 2),
        "waste_prevented_rate": waste_prevented_rate,
        "pending_transfers_count": pending_transfers_count,
        "completed_transfers_count": len(completed_transfers),
        "facilities": facility_matrix
    }
