import os
import pytest
from fastapi.testclient import TestClient
from app.main import app
from app.database import Base, engine, SessionLocal
from app.seed import seed_data
from app.services.redistribution import calculate_priority_score, run_redistribution_matching

client = TestClient(app)

@pytest.fixture(autouse=True)
def setup_database():
    seed_data()
    yield

def test_priority_score_formula():
    # Formula: score = (0.5 * days) + (0.5 * quantity)
    score1 = calculate_priority_score(days_to_expiry=10, quantity=100)
    assert score1 == 55.0

    score2 = calculate_priority_score(days_to_expiry=30, quantity=500)
    assert score2 == 265.0

def test_root_endpoint():
    response = client.get("/")
    assert response.status_code == 200
    assert response.json()["system"] == "MedTrack API"

def test_inventory_batches_endpoint():
    response = client.get("/api/inventory/batches?facility_id=1")
    assert response.status_code == 200
    batches = response.json()
    assert len(batches) > 0

def test_district_summary_endpoint():
    response = client.get("/api/dashboard/district-summary?district=Rampur%20District")
    assert response.status_code == 200
    summary = response.json()
    assert summary["district"] == "Rampur District"
    assert summary["total_facilities"] == 4
    assert summary["near_expiry_count"] > 0

def test_redistribution_requests_endpoint():
    response = client.get("/api/redistribution/requests")
    assert response.status_code == 200
    requests = response.json()
    assert isinstance(requests, list)

def test_forecasting_recommendations_endpoint():
    response = client.get("/api/forecasting/recommendations")
    assert response.status_code == 200
    recs = response.json()
    assert len(recs) > 0
    assert "recommended_order_quantity" in recs[0]
