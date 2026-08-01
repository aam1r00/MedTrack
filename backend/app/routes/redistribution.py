import datetime
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import RedistributionRequest, InventoryBatch, Facility, Medicine, User
from app.schemas import RedistributionRequestOut
from app.auth import get_current_user
from app.services.redistribution import run_redistribution_matching

router = APIRouter(prefix="/api/redistribution", tags=["Redistribution"])

@router.get("/requests")
def get_redistribution_requests(
    facility_id: Optional[int] = Query(None),
    role_type: Optional[str] = Query(None), # "inbound" or "outbound"
    status: Optional[str] = Query(None),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    query = db.query(RedistributionRequest)

    target_fac_id = facility_id or (current_user.facility_id if current_user.role == "Store Manager" else None)

    if target_fac_id:
        if role_type == "inbound":
            query = query.filter(RedistributionRequest.destination_facility_id == target_fac_id)
        elif role_type == "outbound":
            query = query.filter(RedistributionRequest.source_facility_id == target_fac_id)
        else:
            query = query.filter(
                (RedistributionRequest.source_facility_id == target_fac_id) |
                (RedistributionRequest.destination_facility_id == target_fac_id)
            )

    if status:
        query = query.filter(RedistributionRequest.status == status)

    requests = query.order_by(RedistributionRequest.priority_score.asc()).all()
    today = datetime.date.today()
    results = []

    for req in requests:
        src = db.query(Facility).filter(Facility.id == req.source_facility_id).first()
        dest = db.query(Facility).filter(Facility.id == req.destination_facility_id).first()
        batch = db.query(InventoryBatch).filter(InventoryBatch.id == req.batch_id).first()
        med = db.query(Medicine).filter(Medicine.id == batch.medicine_id).first() if batch else None

        results.append({
            "id": req.id,
            "source_facility_id": req.source_facility_id,
            "destination_facility_id": req.destination_facility_id,
            "batch_id": req.batch_id,
            "quantity": req.quantity,
            "priority_score": req.priority_score,
            "status": req.status,
            "created_at": req.created_at,
            "source_facility_name": src.name if src else "Unknown Source",
            "destination_facility_name": dest.name if dest else "Unknown Destination",
            "medicine_name": med.name if med else "Unknown Medicine",
            "category": med.category if med else "General",
            "unit": med.unit if med else "Units",
            "batch_no": batch.batch_no if batch else "N/A",
            "expiry_date": batch.expiry_date if batch else None,
            "days_to_expiry": (batch.expiry_date - today).days if batch else 0,
            "source_facility_type": src.type if src else "",
            "destination_facility_type": dest.type if dest else ""
        })

    return results

@router.post("/trigger")
def trigger_matching(db: Session = Depends(get_db)):
    created = run_redistribution_matching(db)
    return {"message": f"Matching engine executed. Generated {len(created)} new redistribution requests."}

@router.post("/requests/{request_id}/action")
def update_request_status(
    request_id: int,
    action: str = Query(..., description="Action: approve, accept, reject, complete"),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    req = db.query(RedistributionRequest).filter(RedistributionRequest.id == request_id).first()
    if not req:
        raise HTTPException(status_code=404, detail="Redistribution request not found")

    action_lower = action.lower()

    if action_lower == "approve":
        req.status = "Approved"
    elif action_lower == "reject":
        req.status = "Rejected"
    elif action_lower in ["accept", "complete"]:
        req.status = "Completed"

        # Execute stock transfer
        source_batch = db.query(InventoryBatch).filter(InventoryBatch.id == req.batch_id).first()
        if source_batch:
            transfer_qty = min(req.quantity, source_batch.quantity)
            
            # Check total stock for this medicine at the source facility
            all_batches = db.query(InventoryBatch).filter(
                InventoryBatch.facility_id == source_batch.facility_id,
                InventoryBatch.medicine_id == source_batch.medicine_id,
                InventoryBatch.status != "Expired"
            ).all()
            total_stock = sum(b.quantity for b in all_batches)
            
            if total_stock - transfer_qty < 100:
                raise HTTPException(status_code=400, detail="Cannot transfer: Hospital cannot have less than 100 units of any medicine")
            
            source_batch.quantity -= transfer_qty
            if source_batch.quantity <= 0:
                source_batch.status = "Transferred"

            # Check if destination facility already has an active batch of this medicine & batch_no
            dest_batch = db.query(InventoryBatch).filter(
                InventoryBatch.facility_id == req.destination_facility_id,
                InventoryBatch.medicine_id == source_batch.medicine_id,
                InventoryBatch.batch_no == source_batch.batch_no
            ).first()

            if dest_batch:
                dest_batch.quantity += transfer_qty
                dest_batch.status = "Active"
            else:
                new_batch = InventoryBatch(
                    facility_id=req.destination_facility_id,
                    medicine_id=source_batch.medicine_id,
                    batch_no=source_batch.batch_no,
                    quantity=transfer_qty,
                    expiry_date=source_batch.expiry_date,
                    status="Active"
                )
                db.add(new_batch)

    db.commit()
    db.refresh(req)
    return {"message": f"Request status updated to {req.status}", "request_id": req.id, "status": req.status}

from pydantic import BaseModel
class ManualTransferRequest(BaseModel):
    batch_id: int
    destination_facility_id: int
    quantity: int

@router.post("/manual-transfer")
def manual_transfer(
    transfer: ManualTransferRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    source_batch = db.query(InventoryBatch).filter(InventoryBatch.id == transfer.batch_id).first()
    if not source_batch:
        raise HTTPException(status_code=404, detail="Source batch not found")
        
    transfer_qty = min(transfer.quantity, source_batch.quantity)
    if transfer_qty <= 0:
        raise HTTPException(status_code=400, detail="Invalid quantity")

    # Check total stock for this medicine at the source facility
    all_batches = db.query(InventoryBatch).filter(
        InventoryBatch.facility_id == source_batch.facility_id,
        InventoryBatch.medicine_id == source_batch.medicine_id,
        InventoryBatch.status != "Expired"
    ).all()
    total_stock = sum(b.quantity for b in all_batches)
    
    if total_stock - transfer_qty < 100:
        raise HTTPException(status_code=400, detail="Cannot transfer: Hospital cannot have less than 100 units of any medicine")

    source_batch.quantity -= transfer_qty
    if source_batch.quantity <= 0:
        source_batch.status = "Transferred"

    dest_batch = db.query(InventoryBatch).filter(
        InventoryBatch.facility_id == transfer.destination_facility_id,
        InventoryBatch.medicine_id == source_batch.medicine_id,
        InventoryBatch.batch_no == source_batch.batch_no
    ).first()

    if dest_batch:
        dest_batch.quantity += transfer_qty
        dest_batch.status = "Active"
    else:
        new_batch = InventoryBatch(
            facility_id=transfer.destination_facility_id,
            medicine_id=source_batch.medicine_id,
            batch_no=source_batch.batch_no,
            quantity=transfer_qty,
            expiry_date=source_batch.expiry_date,
            status="Active"
        )
        db.add(new_batch)

    # Record the transfer as a completed request for audit logs
    req = RedistributionRequest(
        source_facility_id=source_batch.facility_id,
        destination_facility_id=transfer.destination_facility_id,
        batch_id=source_batch.id,
        quantity=transfer_qty,
        priority_score=10.0,
        status="Completed"
    )
    db.add(req)
    db.commit()
    return {"message": "Manual transfer completed successfully"}

class CreateRequestPayload(BaseModel):
    batch_id: int
    destination_facility_id: int
    quantity: int

@router.post("/create-request")
def create_manual_request(
    payload: CreateRequestPayload,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    source_batch = db.query(InventoryBatch).filter(InventoryBatch.id == payload.batch_id).first()
    if not source_batch:
        raise HTTPException(status_code=404, detail="Source batch not found")
        
    req_qty = min(payload.quantity, source_batch.quantity)
    if req_qty <= 0:
        raise HTTPException(status_code=400, detail="Invalid quantity")

    req = RedistributionRequest(
        source_facility_id=source_batch.facility_id,
        destination_facility_id=payload.destination_facility_id,
        batch_id=source_batch.id,
        quantity=req_qty,
        priority_score=15.0, # High priority for manual requests
        status="Pending"
    )
    db.add(req)
    db.commit()
    db.refresh(req)
    return {"message": "Request created successfully", "request_id": req.id}
