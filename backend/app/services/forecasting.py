from sqlalchemy.orm import Session
from sqlalchemy import func
from app.models import ConsumptionLog, Facility, Medicine, InventoryBatch
from app.schemas import ForecastRecommendation

def calculate_demand_forecast(db: Session, facility_id: int = None) -> list:
    """
    Calculates 3-month moving average consumption for medicines per facility
    and recommends next month's order quantity.
    Formula: Recommended = (Avg Monthly Consumption * 1.5 Safety Stock) - Current Stock
    """
    results = []
    
    query = db.query(Facility)
    if facility_id:
        query = query.filter(Facility.id == facility_id)
    facilities = query.all()

    for fac in facilities:
        medicines = db.query(Medicine).all()
        for med in medicines:
            # Fetch consumption logs for this facility and medicine
            logs = db.query(ConsumptionLog).filter(
                ConsumptionLog.facility_id == fac.id,
                ConsumptionLog.medicine_id == med.id
            ).order_by(ConsumptionLog.year.desc(), ConsumptionLog.month.desc()).limit(6).all()

            if logs:
                total_used = sum([l.quantity_used for l in logs])
                avg_monthly = total_used / len(logs)
            else:
                avg_monthly = 40.0 # Default baseline fallback if no logs exist

            # Get current active stock
            current_stock = db.query(func.coalesce(func.sum(InventoryBatch.quantity), 0)).filter(
                InventoryBatch.facility_id == fac.id,
                InventoryBatch.medicine_id == med.id,
                InventoryBatch.status != "Expired"
            ).scalar()

            # Target buffer is 1.5x monthly consumption
            target_stock = int(avg_monthly * 1.5)
            recommended_order = max(0, target_stock - current_stock)

            if current_stock < (avg_monthly * 0.5):
                urgency = "Critical Shortage"
            elif current_stock < avg_monthly:
                urgency = "Low Stock"
            elif current_stock > (avg_monthly * 2.5):
                urgency = "Overstocked"
            else:
                urgency = "Optimal"

            results.append(ForecastRecommendation(
                facility_id=fac.id,
                facility_name=fac.name,
                medicine_id=med.id,
                medicine_name=med.name,
                category=med.category,
                current_stock=current_stock,
                average_monthly_consumption=round(avg_monthly, 1),
                recommended_order_quantity=recommended_order,
                urgency=urgency
            ))

    return results
