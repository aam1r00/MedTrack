import datetime
from sqlalchemy import Column, Integer, String, Float, DateTime, ForeignKey, Date
from sqlalchemy.orm import relationship
from app.database import Base

class Facility(Base):
    __tablename__ = "facilities"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    type = Column(String, nullable=False) # e.g. "District Hospital", "CHC", "PHC"
    district = Column(String, nullable=False)
    min_stock_threshold = Column(Integer, default=50)
    contact_email = Column(String, nullable=True)

    users = relationship("User", back_populates="facility")
    batches = relationship("InventoryBatch", back_populates="facility")

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    email = Column(String, unique=True, index=True, nullable=False)
    role = Column(String, nullable=False) # "Store Manager" or "District Officer"
    facility_id = Column(Integer, ForeignKey("facilities.id"), nullable=True)
    password_hash = Column(String, nullable=False)

    facility = relationship("Facility", back_populates="users")

class Medicine(Base):
    __tablename__ = "medicines"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    category = Column(String, nullable=False) # Antibiotics, Analgesics, Emergency, etc.
    unit = Column(String, nullable=False) # Strips, Vials, Bottles, Tablets
    unit_cost = Column(Float, default=10.0)

    batches = relationship("InventoryBatch", back_populates="medicine")

class InventoryBatch(Base):
    __tablename__ = "inventory_batches"

    id = Column(Integer, primary_key=True, index=True)
    facility_id = Column(Integer, ForeignKey("facilities.id"), nullable=False)
    medicine_id = Column(Integer, ForeignKey("medicines.id"), nullable=False)
    batch_no = Column(String, nullable=False)
    quantity = Column(Integer, nullable=False)
    expiry_date = Column(Date, nullable=False)
    status = Column(String, default="Active") # Active, Near Expiry, Transferred, Expired

    facility = relationship("Facility", back_populates="batches")
    medicine = relationship("Medicine", back_populates="batches")
    alerts = relationship("ExpiryAlert", back_populates="batch")

class ExpiryAlert(Base):
    __tablename__ = "expiry_alerts"

    id = Column(Integer, primary_key=True, index=True)
    batch_id = Column(Integer, ForeignKey("inventory_batches.id"), nullable=False)
    alert_level = Column(String, nullable=False) # Urgent 15d, Warning 30d, Notice 60d, Info 90d
    triggered_at = Column(DateTime, default=datetime.datetime.utcnow)

    batch = relationship("InventoryBatch", back_populates="alerts")

class RedistributionRequest(Base):
    __tablename__ = "redistribution_requests"

    id = Column(Integer, primary_key=True, index=True)
    source_facility_id = Column(Integer, ForeignKey("facilities.id"), nullable=False)
    destination_facility_id = Column(Integer, ForeignKey("facilities.id"), nullable=False)
    batch_id = Column(Integer, ForeignKey("inventory_batches.id"), nullable=False)
    quantity = Column(Integer, nullable=False)
    priority_score = Column(Float, default=0.0)
    status = Column(String, default="Pending") # Pending, Approved, Accepted, Rejected, Completed
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    source_facility = relationship("Facility", foreign_keys=[source_facility_id])
    destination_facility = relationship("Facility", foreign_keys=[destination_facility_id])
    batch = relationship("InventoryBatch")

class ConsumptionLog(Base):
    __tablename__ = "consumption_logs"

    id = Column(Integer, primary_key=True, index=True)
    facility_id = Column(Integer, ForeignKey("facilities.id"), nullable=False)
    medicine_id = Column(Integer, ForeignKey("medicines.id"), nullable=False)
    month = Column(Integer, nullable=False)
    year = Column(Integer, nullable=False)
    quantity_used = Column(Integer, nullable=False)

    facility = relationship("Facility")
    medicine = relationship("Medicine")

class AuditLog(Base):
    __tablename__ = "audit_logs"

    id = Column(Integer, primary_key=True, index=True)
    district = Column(String, nullable=False, index=True)
    facility_name = Column(String, nullable=False)
    action = Column(String, nullable=False) # e.g. "Stock Added", "Redistribution Requested", "Critical Shortage"
    details = Column(String, nullable=False)
    timestamp = Column(DateTime, default=datetime.datetime.utcnow)

class Message(Base):
    __tablename__ = "messages"

    id = Column(Integer, primary_key=True, index=True)
    sender_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    district = Column(String, nullable=False, index=True)
    content = Column(String, nullable=False)
    timestamp = Column(DateTime, default=datetime.datetime.utcnow)

    sender = relationship("User")
