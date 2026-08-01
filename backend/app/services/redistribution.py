import datetime
from sqlalchemy.orm import Session
from sqlalchemy import func
from app.models import InventoryBatch, Facility, RedistributionRequest, Medicine

def calculate_priority_score(days_to_expiry: int, quantity: int) -> float:
    # score = (0.5 * days_to_expiry) + (0.5 * quantity)
    # Lower score indicates higher urgency to redistribute
    days = max(1, days_to_expiry)
    return round((0.5 * days) + (0.5 * quantity), 2)

def run_redistribution_matching(db: Session):
    """
    Scans for near-expiry batches (expiring within 90 days), finds facilities in the same district
    with medicine stock below minimum threshold, and generates transfer requests.
    """
    today = datetime.date.today()
    ninety_days = today + datetime.timedelta(days=90)

    # 1. Fetch active batches expiring within 90 days
    near_expiry_batches = db.query(InventoryBatch).filter(
        InventoryBatch.status.in_(["Active", "Near Expiry"]),
        InventoryBatch.expiry_date <= ninety_days,
        InventoryBatch.quantity > 0
    ).all()

    created_requests = []

    for batch in near_expiry_batches:
        days_left = (batch.expiry_date - today).days
        score = calculate_priority_score(days_left, batch.quantity)

        # Update batch status if needed
        if batch.status != "Near Expiry":
            batch.status = "Near Expiry"

        source_facility = db.query(Facility).filter(Facility.id == batch.facility_id).first()
        if not source_facility:
            continue

        # 2. Find other facilities in the same district
        district_facilities = db.query(Facility).filter(
            Facility.district == source_facility.district,
            Facility.id != source_facility.id
        ).all()

        for dest in district_facilities:
            # Check total existing stock of this medicine at destination facility
            total_stock = db.query(func.coalesce(func.sum(InventoryBatch.quantity), 0)).filter(
                InventoryBatch.facility_id == dest.id,
                InventoryBatch.medicine_id == batch.medicine_id,
                InventoryBatch.status != "Expired"
            ).scalar()

            if total_stock < dest.min_stock_threshold:
                # Check if a pending or approved request already exists for this batch & destination
                existing_req = db.query(RedistributionRequest).filter(
                    RedistributionRequest.batch_id == batch.id,
                    RedistributionRequest.destination_facility_id == dest.id,
                    RedistributionRequest.status.in_(["Pending", "Approved"])
                ).first()

                if not existing_req:
                    # Suggested transfer quantity is up to batch quantity or threshold gap
                    needed = dest.min_stock_threshold - total_stock
                    transfer_qty = min(batch.quantity, max(needed, 20))

                    req = RedistributionRequest(
                        source_facility_id=source_facility.id,
                        destination_facility_id=dest.id,
                        batch_id=batch.id,
                        quantity=transfer_qty,
                        priority_score=score,
                        status="Pending",
                        created_at=datetime.datetime.utcnow()
                    )
                    db.add(req)
                    created_requests.append(req)

    db.commit()
    return created_requests
