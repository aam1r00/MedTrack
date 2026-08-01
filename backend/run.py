import uvicorn
from app.seed import seed_data

if __name__ == "__main__":
    print("Pre-seeding database for demo readiness...")
    try:
        seed_data()
    except Exception as e:
        print("Seed notice:", e)
        
    print("Starting MedTrack FastAPI server on http://localhost:8000 ...")
    uvicorn.run("app.main:app", host="0.0.0.0", port=8000, reload=True)
