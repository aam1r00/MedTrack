import datetime
from typing import Optional, List
from pydantic import BaseModel, EmailStr

# Auth Schemas
class Token(BaseModel):
    access_token: str
    token_type: str
    user_id: int
    name: str
    email: str
    role: str
    facility_id: Optional[int] = None
    facility_name: Optional[str] = None

class LoginRequest(BaseModel):
    email: str
    password: str

# Facility Schemas
class FacilityBase(BaseModel):
    name: str
    type: str
    district: str
    min_stock_threshold: int = 50
    contact_email: Optional[str] = None

class FacilityOut(FacilityBase):
    id: int
    class Config:
        from_attributes = True

# Medicine Schemas
class MedicineBase(BaseModel):
    name: str
    category: str
    unit: str
    unit_cost: float = 10.0

class MedicineOut(MedicineBase):
    id: int
    class Config:
        from_attributes = True

# Inventory Batch Schemas
class InventoryBatchCreate(BaseModel):
    facility_id: int
    medicine_id: int
    batch_no: str
    quantity: int
    expiry_date: datetime.date

class InventoryBatchOut(BaseModel):
    id: int
    facility_id: int
    medicine_id: int
    batch_no: str
    quantity: int
    expiry_date: datetime.date
    status: str
    days_to_expiry: Optional[int] = None
    medicine_name: Optional[str] = None
    category: Optional[str] = None
    unit: Optional[str] = None
    facility_name: Optional[str] = None
    class Config:
        from_attributes = True

# Expiry Alert Schema
class ExpiryAlertOut(BaseModel):
    id: int
    batch_id: int
    alert_level: str
    triggered_at: datetime.datetime
    batch: Optional[InventoryBatchOut] = None
    class Config:
        from_attributes = True

# Redistribution Schemas
class RedistributionRequestCreate(BaseModel):
    source_facility_id: int
    destination_facility_id: int
    batch_id: int
    quantity: int

class RedistributionRequestOut(BaseModel):
    id: int
    source_facility_id: int
    destination_facility_id: int
    batch_id: int
    quantity: int
    priority_score: float
    status: str
    created_at: datetime.datetime
    source_facility_name: Optional[str] = None
    destination_facility_name: Optional[str] = None
    medicine_name: Optional[str] = None
    batch_no: Optional[str] = None
    expiry_date: Optional[datetime.date] = None
    days_to_expiry: Optional[int] = None
    class Config:
        from_attributes = True

# Forecasting Schemas
class ForecastRecommendation(BaseModel):
    facility_id: int
    facility_name: str
    medicine_id: int
    medicine_name: str
    category: str
    current_stock: int
    average_monthly_consumption: float
    recommended_order_quantity: int
    urgency: str

# Audit Log Schemas
class AuditLogOut(BaseModel):
    id: int
    district: str
    facility_name: str
    action: str
    details: str
    timestamp: datetime.datetime
    class Config:
        from_attributes = True

# Message Schemas
class MessageCreate(BaseModel):
    sender_id: int
    district: str
    content: str

class MessageOut(BaseModel):
    id: int
    sender_id: int
    district: str
    content: str
    timestamp: datetime.datetime
    sender_name: Optional[str] = None
    sender_facility: Optional[str] = None
    class Config:
        from_attributes = True
