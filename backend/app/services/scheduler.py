import datetime
from sqlalchemy.orm import Session
from app.models import InventoryBatch, ExpiryAlert, Facility, Medicine, Message
from app.services.redistribution import run_redistribution_matching

def check_expiring_batches_and_alert(db: Session):
    """
    Scans all active batches, calculates days remaining, sets alerts, and triggers redistribution.
    Thresholds:
      - <= 15 days: Urgent 15d
      - <= 30 days: Warning 30d
      - <= 60 days: Notice 60d
      - <= 90 days: Info 90d
    """
    today = datetime.date.today()
    batches = db.query(InventoryBatch).filter(InventoryBatch.quantity > 0).all()

    for batch in batches:
        days_left = (batch.expiry_date - today).days

        if days_left <= 0:
            batch.status = "Expired"
            continue

        alert_level = None
        if days_left <= 15:
            alert_level = "Urgent 15d"
        elif days_left <= 30:
            alert_level = "Warning 30d"
        elif days_left <= 60:
            alert_level = "Notice 60d"
        elif days_left <= 90:
            alert_level = "Info 90d"

        if alert_level:
            batch.status = "Near Expiry"
            # Check if alert for this batch already exists for today
            existing_alert = db.query(ExpiryAlert).filter(
                ExpiryAlert.batch_id == batch.id,
                ExpiryAlert.alert_level == alert_level
            ).first()

            if not existing_alert:
                alert = ExpiryAlert(
                    batch_id=batch.id,
                    alert_level=alert_level,
                    triggered_at=datetime.datetime.utcnow()
                )
                db.add(alert)
                
                # Auto-post a message to the district communication board for high priority alerts
                if days_left <= 30:
                    fac = db.query(Facility).filter(Facility.id == batch.facility_id).first()
                    med = db.query(Medicine).filter(Medicine.id == batch.medicine_id).first()
                    if fac and med:
                        msg = Message(
                            sender_id=1,  # System admin/automated ID
                            district=fac.district,
                            content=f"SYSTEM ALERT: {fac.name} has {batch.quantity} units of {med.name} (Batch {batch.batch_no}) expiring in {days_left} days. Please coordinate transfer if needed."
                        )
                        db.add(msg)

    db.commit()

    # Run auto-redistribution matching
    run_redistribution_matching(db)
