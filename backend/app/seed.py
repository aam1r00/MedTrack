import datetime
from app.database import engine, Base, SessionLocal
from app.models import Facility, User, Medicine, InventoryBatch, ConsumptionLog, AuditLog, Message
from app.auth import hash_password
from app.services.scheduler import check_expiring_batches_and_alert

def seed_data():
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)

    db = SessionLocal()

    print("Seeding Facilities...")
    # New Delhi
    nd_fac1 = Facility(name="District Hospital New Delhi", type="District Hospital", district="New Delhi", min_stock_threshold=200, contact_email="dh.nd@health.gov.in")
    nd_fac2 = Facility(name="Safdarjung Hospital", type="Central Govt Hospital", district="New Delhi", min_stock_threshold=500, contact_email="safdarjung@health.gov.in")
    nd_fac3 = Facility(name="RML Hospital", type="Central Govt Hospital", district="New Delhi", min_stock_threshold=400, contact_email="rml@health.gov.in")
    
    # Noida
    no_fac1 = Facility(name="District Hospital Noida", type="District Hospital", district="Noida", min_stock_threshold=150, contact_email="dh.noida@health.gov.in")
    no_fac2 = Facility(name="CHC Bhangel", type="Community Health Centre", district="Noida", min_stock_threshold=80, contact_email="chc.bhangel@health.gov.in")
    no_fac3 = Facility(name="PHC Bisrakh", type="Primary Health Centre", district="Noida", min_stock_threshold=50, contact_email="phc.bisrakh@health.gov.in")

    # Aligarh
    al_fac1 = Facility(name="District Hospital Aligarh", type="District Hospital", district="Aligarh", min_stock_threshold=120, contact_email="dh.aligarh@health.gov.in")
    al_fac2 = Facility(name="CHC Atrauli", type="Community Health Centre", district="Aligarh", min_stock_threshold=60, contact_email="chc.atrauli@health.gov.in")
    al_fac3 = Facility(name="PHC Khair", type="Primary Health Centre", district="Aligarh", min_stock_threshold=40, contact_email="phc.khair@health.gov.in")

    db.add_all([nd_fac1, nd_fac2, nd_fac3, no_fac1, no_fac2, no_fac3, al_fac1, al_fac2, al_fac3])
    db.commit()

    print("Seeding Users...")
    users = [
        # New Delhi Users
        User(name="Dr. Rajesh Sharma", email="manager.dh.nd@medtrack.gov.in", role="Store Manager", facility_id=nd_fac1.id, password_hash=hash_password("rajesh123")),
        User(name="Dr. Anjali Gupta", email="manager.safdarjung@medtrack.gov.in", role="Store Manager", facility_id=nd_fac2.id, password_hash=hash_password("anjali123")),
        User(name="Suresh Kumar", email="manager.rml@medtrack.gov.in", role="Store Manager", facility_id=nd_fac3.id, password_hash=hash_password("suresh123")),
        User(name="Dr. Vikramaditya Singh", email="officer.nd@medtrack.gov.in", role="District Officer", facility_id=None, password_hash=hash_password("district123")),
        
        # Noida Users
        User(name="Anita Verma", email="manager.dh.noida@medtrack.gov.in", role="Store Manager", facility_id=no_fac1.id, password_hash=hash_password("anita123")),
        User(name="Dr. Meera Das", email="officer.noida@medtrack.gov.in", role="District Officer", facility_id=None, password_hash=hash_password("district123")),

        # Aligarh Users
        User(name="Dr. Sameer Khan", email="manager.dh.aligarh@medtrack.gov.in", role="Store Manager", facility_id=al_fac1.id, password_hash=hash_password("sameer123")),
        User(name="Priyanka Singh", email="officer.aligarh@medtrack.gov.in", role="District Officer", facility_id=None, password_hash=hash_password("district123")),
    ]
    db.add_all(users)
    db.commit()

    print("Seeding Medicines...")
    m1 = Medicine(name="Amoxicillin 500mg", category="Antibiotics", unit="Strips", unit_cost=35.0)
    m2 = Medicine(name="Paracetamol 500mg", category="Analgesics", unit="Strips", unit_cost=12.0)
    m3 = Medicine(name="Metformin 500mg", category="Chronic Care", unit="Strips", unit_cost=22.0)
    m4 = Medicine(name="Amlodipine 5mg", category="Chronic Care", unit="Strips", unit_cost=18.0)
    m5 = Medicine(name="ORS Sachet 21.8g", category="Emergency", unit="Sachets", unit_cost=8.0)
    m6 = Medicine(name="Ceftriaxone 1g Injection", category="Critical Care", unit="Vials", unit_cost=65.0)

    db.add_all([m1, m2, m3, m4, m5, m6])
    db.commit()

    today = datetime.date.today()
    now = datetime.datetime.utcnow()

    import random
    
    print("Seeding Inventory Batches...")
    batches = []
    facilities = [nd_fac1, nd_fac2, nd_fac3, no_fac1, no_fac2, no_fac3, al_fac1, al_fac2, al_fac3]
    all_meds = [m1, m2, m3, m4, m5, m6]
    
    for fac in facilities:
        for m in all_meds:
            # Generate random distinct amounts for every hospital
            qty = random.randint(100, 1500)
            days = random.randint(10, 400)
            batches.append(InventoryBatch(
                facility_id=fac.id,
                medicine_id=m.id,
                batch_no=f"{m.name[:3].upper()}-2025-{random.randint(10,99)}",
                quantity=qty,
                expiry_date=today + datetime.timedelta(days=days),
                status="Active"
            ))
            
    db.add_all(batches)
    db.commit()
    
    print("Seeding Audit Logs...")
    logs = [
        AuditLog(district="New Delhi", facility_name="District Hospital New Delhi", action="Stock Added", details="Added 300 strips of Amoxicillin 500mg.", timestamp=now - datetime.timedelta(hours=2)),
        AuditLog(district="New Delhi", facility_name="Safdarjung Hospital", action="Critical Shortage", details="Emergency Alert: ORS Sachet stock is critically low.", timestamp=now - datetime.timedelta(hours=1)),
        AuditLog(district="Noida", facility_name="District Hospital Noida", action="Stock Added", details="Received 200 vials of Ceftriaxone 1g.", timestamp=now - datetime.timedelta(minutes=45)),
        AuditLog(district="Aligarh", facility_name="CHC Atrauli", action="Stock Expiring", details="Amlodipine 5mg batch AML-2025-05 expires in 15 days.", timestamp=now - datetime.timedelta(minutes=10)),
    ]
    db.add_all(logs)
    
    print("Seeding Messages...")
    msgs = [
        Message(sender_id=1, district="New Delhi", content="We have excess Amoxicillin that expires soon, can transfer if needed.", timestamp=now - datetime.timedelta(minutes=30)),
        Message(sender_id=3, district="New Delhi", content="We are critically low on ORS Sachets at RML.", timestamp=now - datetime.timedelta(minutes=15)),
        Message(sender_id=4, district="New Delhi", content="I will approve an immediate transfer of ORS to RML once a request is made.", timestamp=now - datetime.timedelta(minutes=5)),
    ]
    db.add_all(msgs)
    db.commit()

    print("Running initial expiry check & redistribution matching...")
    check_expiring_batches_and_alert(db)

    print("Data seeding completed successfully!")
    db.close()

if __name__ == "__main__":
    seed_data()
