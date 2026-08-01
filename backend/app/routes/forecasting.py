from typing import Optional
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from app.database import get_db
from app.services.forecasting import calculate_demand_forecast

router = APIRouter(prefix="/api/forecasting", tags=["Forecasting"])

@router.get("/recommendations")
def get_forecasting_recommendations(
    facility_id: Optional[int] = Query(None),
    db: Session = Depends(get_db)
):
    recommendations = calculate_demand_forecast(db, facility_id=facility_id)
    return recommendations
