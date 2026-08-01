from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import User, Facility
from app.schemas import Token, LoginRequest
from app.auth import verify_password, create_access_token, get_current_user

router = APIRouter(prefix="/api/auth", tags=["Auth"])

@router.post("/login", response_model=Token)
def login(request: LoginRequest, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == request.email).first()
    if not user or not verify_password(request.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password"
        )
    
    facility_name = None
    if user.facility_id:
        facility = db.query(Facility).filter(Facility.id == user.facility_id).first()
        if facility:
            facility_name = facility.name

    access_token = create_access_token(data={"sub": user.email, "role": user.role})
    
    return Token(
        access_token=access_token,
        token_type="bearer",
        user_id=user.id,
        name=user.name,
        email=user.email,
        role=user.role,
        facility_id=user.facility_id,
        facility_name=facility_name
    )

@router.get("/me")
def get_me(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    facility_name = None
    if current_user.facility_id:
        facility = db.query(Facility).filter(Facility.id == current_user.facility_id).first()
        if facility:
            facility_name = facility.name

    return {
        "id": current_user.id,
        "name": current_user.name,
        "email": current_user.email,
        "role": current_user.role,
        "facility_id": current_user.facility_id,
        "facility_name": facility_name
    }

@router.get("/preset-users")
def get_preset_users(db: Session = Depends(get_db)):
    users = db.query(User).all()
    res = []
    for u in users:
        fac_name = None
        district = None
        if u.facility_id:
            fac = db.query(Facility).filter(Facility.id == u.facility_id).first()
            if fac:
                fac_name = fac.name
                district = fac.district
        # For District Officers without a facility, infer from email or name temporarily
        if not district:
            if 'nd@' in u.email:
                district = "New Delhi"
            elif 'noida@' in u.email:
                district = "Noida"
            elif 'aligarh@' in u.email:
                district = "Aligarh"
                
        res.append({
            "id": u.id,
            "name": u.name,
            "email": u.email,
            "role": u.role,
            "facility_id": u.facility_id,
            "facility_name": fac_name,
            "district": district
        })
    return res
