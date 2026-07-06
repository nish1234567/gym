from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict, EmailStr
from typing import List, Optional
import uuid
from datetime import datetime, timezone


ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI(title="Iron Vault Gym API")

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")


# ================= Models =================

class Inquiry(BaseModel):
    model_config = ConfigDict(extra="ignore")

    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    email: EmailStr
    phone: str
    interest: str  # membership | personal-training | classes | tour | other
    preferred_date: Optional[str] = None  # ISO date string (YYYY-MM-DD)
    message: Optional[str] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class InquiryCreate(BaseModel):
    name: str = Field(..., min_length=2, max_length=80)
    email: EmailStr
    phone: str = Field(..., min_length=6, max_length=25)
    interest: str = Field(..., min_length=2, max_length=40)
    preferred_date: Optional[str] = Field(default=None, max_length=20)
    message: Optional[str] = Field(default=None, max_length=1000)


# ================= Routes =================

@api_router.get("/")
async def root():
    return {"message": "Iron Vault Gym API", "status": "online"}


@api_router.post("/inquiries", response_model=Inquiry, status_code=201)
async def create_inquiry(payload: InquiryCreate):
    inquiry = Inquiry(**payload.model_dump())
    doc = inquiry.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    await db.inquiries.insert_one(doc)
    return inquiry


@api_router.get("/inquiries", response_model=List[Inquiry])
async def list_inquiries():
    docs = await db.inquiries.find({}, {"_id": 0}).sort("created_at", -1).to_list(500)
    for d in docs:
        if isinstance(d.get('created_at'), str):
            try:
                d['created_at'] = datetime.fromisoformat(d['created_at'])
            except Exception:
                pass
    return docs


@api_router.get("/facilities")
async def list_facilities():
    """Static curated facility list."""
    return {
        "facilities": [
            {"id": "strength", "name": "Strength Zone", "detail": "Rogue racks, calibrated plates, deadlift platforms."},
            {"id": "cardio", "name": "Cardio Deck", "detail": "Assault bikes, Woodway treadmills, Concept2 rowers."},
            {"id": "functional", "name": "Functional Turf", "detail": "40m turf lane, sleds, plyo boxes, battle ropes."},
            {"id": "studio", "name": "Class Studio", "detail": "HIIT, mobility, boxing, yoga — 20+ classes weekly."},
            {"id": "recovery", "name": "Recovery Lounge", "detail": "Sauna, cold plunge, compression boots, massage."},
            {"id": "lockers", "name": "Locker Rooms", "detail": "Premium showers, private lockers, towel service."},
        ]
    }


# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)


@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
