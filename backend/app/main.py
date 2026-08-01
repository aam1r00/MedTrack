from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.database import engine, Base
from app.routes import auth, inventory, redistribution, dashboard, forecasting, communication
from app.seed import seed_data
import os

# Create DB tables
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="MedTrack API",
    description="Medicine Expiry & Redistribution Tracker API for Govt Hospitals/PHCs",
    version="1.0.0"
)

# CORS configuration for React Vite frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register API Routers
app.include_router(auth.router)
app.include_router(inventory.router)
app.include_router(redistribution.router)
app.include_router(dashboard.router)
app.include_router(forecasting.router)
app.include_router(communication.router)

@app.on_event("startup")
def startup_event():
    # Auto-seed database if empty
    db_file = "./medtrack.db"
    if not os.path.exists(db_file) or os.path.getsize(db_file) == 0:
        print("Initializing & seeding database...")
        seed_data()

@app.get("/")
def read_root():
    return {
        "system": "MedTrack API",
        "status": "Online",
        "docs": "/docs",
        "message": "Medicine Expiry & Redistribution Tracker API ready"
    }
