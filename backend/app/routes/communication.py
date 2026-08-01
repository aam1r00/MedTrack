from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from typing import List
from app.database import get_db
from app.models import AuditLog, Message, User
from app.schemas import AuditLogOut, MessageCreate, MessageOut
import datetime

router = APIRouter(prefix="/api/communication", tags=["Communication"])

@router.get("/audit-logs", response_model=List[AuditLogOut])
def get_audit_logs(district: str = "New Delhi", db: Session = Depends(get_db)):
    # Get latest 20 audit logs for a district
    logs = db.query(AuditLog).filter(AuditLog.district == district).order_by(AuditLog.timestamp.desc()).limit(20).all()
    return logs

@router.get("/messages", response_model=List[MessageOut])
def get_messages(district: str = "New Delhi", db: Session = Depends(get_db)):
    messages = db.query(Message).filter(Message.district == district).order_by(Message.timestamp.desc()).limit(50).all()
    # Format response
    result = []
    for m in messages:
        sender_name = "Unknown"
        sender_facility = "Unknown"
        if m.sender:
            sender_name = m.sender.name
            if m.sender.facility:
                sender_facility = m.sender.facility.name
            elif m.sender.role == "District Officer":
                sender_facility = "District Headquarters"
        
        result.append({
            "id": m.id,
            "sender_id": m.sender_id,
            "district": m.district,
            "content": m.content,
            "timestamp": m.timestamp,
            "sender_name": sender_name,
            "sender_facility": sender_facility
        })
    return result

@router.post("/messages", response_model=MessageOut)
def post_message(message: MessageCreate, db: Session = Depends(get_db)):
    db_msg = Message(
        sender_id=message.sender_id,
        district=message.district,
        content=message.content,
        timestamp=datetime.datetime.utcnow()
    )
    db.add(db_msg)
    db.commit()
    db.refresh(db_msg)
    
    sender_name = "Unknown"
    sender_facility = "Unknown"
    if db_msg.sender:
        sender_name = db_msg.sender.name
        if db_msg.sender.facility:
            sender_facility = db_msg.sender.facility.name
        elif db_msg.sender.role == "District Officer":
            sender_facility = "District Headquarters"

    return {
        "id": db_msg.id,
        "sender_id": db_msg.sender_id,
        "district": db_msg.district,
        "content": db_msg.content,
        "timestamp": db_msg.timestamp,
        "sender_name": sender_name,
        "sender_facility": sender_facility
    }
