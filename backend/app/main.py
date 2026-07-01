from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api.api_v1.api import api_router
from app.core.config import settings

from fastapi.staticfiles import StaticFiles

app = FastAPI(
    title=settings.PROJECT_NAME,
    openapi_url=f"{settings.API_V1_STR}/openapi.json",
    description="Industrial Brain AI Backend API",
    version="0.1.0",
)

import os
os.makedirs("uploads", exist_ok=True)
app.mount("/uploads", StaticFiles(directory="uploads"), name="uploads")

@app.on_event("startup")
async def startup_event():
    from app.db.session import engine, SessionLocal
    from app.db.base import Base
    from sqlalchemy import select
    from app.models.user import User
    from app.core import security
    
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
        
    async with SessionLocal() as db:
        stmt = select(User).where(User.email == "admin@factory.com")
        result = await db.execute(stmt)
        admin = result.scalar_one_or_none()
        
        if not admin:
            new_admin = User(
                email="admin@factory.com",
                full_name="Factory Admin",
                hashed_password=security.get_password_hash("admin123"),
                role="admin",
                is_superuser=True
            )
            db.add(new_admin)
            await db.commit()


# Set all CORS enabled origins
# Set all CORS enabled origins
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:3001", "http://127.0.0.1:3000", "http://127.0.0.1:3001"],
    allow_origin_regex="https?://.*",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(api_router, prefix=settings.API_V1_STR)

@app.get("/health")
def health_check():
    return {"status": "ok", "message": "Industrial Brain AI API is running"}
