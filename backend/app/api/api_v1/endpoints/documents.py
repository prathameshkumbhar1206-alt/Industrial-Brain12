from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
import os
import uuid
import httpx
from typing import List

from app.api import deps
from app.models.user import User
from app.models.document import Document
from app.schemas.document import Document as DocumentSchema

router = APIRouter()

UPLOAD_DIR = "uploads"
os.makedirs(UPLOAD_DIR, exist_ok=True)

@router.post("/upload", response_model=DocumentSchema)
async def upload_document(
    file: UploadFile = File(...),
    db: AsyncSession = Depends(deps.get_db),
    current_user: User = Depends(deps.get_current_active_user)
) -> DocumentSchema:
    # Save file locally
    file_extension = file.filename.split(".")[-1]
    unique_filename = f"{uuid.uuid4()}.{file_extension}"
    file_path = os.path.join(UPLOAD_DIR, unique_filename)
    
    with open(file_path, "wb") as buffer:
        content = await file.read()
        buffer.write(content)
        
    # Save metadata to DB
    db_document = Document(
        title=file.filename,
        file_type=file.content_type,
        file_path=file_path,
        uploaded_by_id=current_user.id
    )
    db.add(db_document)
    await db.commit()
    await db.refresh(db_document)
    
    # Trigger the AI Ingestion Service
    try:
        async with httpx.AsyncClient() as client:
            ai_service_url = os.getenv("AI_SERVICE_URL", "http://localhost:8001")
            await client.post(
                f"{ai_service_url}/api/v1/ai/ingest",
                json={"document_id": db_document.id, "file_path": db_document.file_path},
                timeout=5.0
            )
    except Exception as e:
        print(f"Failed to trigger AI service: {e}")
        # Mark document as failed if AI service is unreachable, though we might still want to return success for upload
        
    return db_document

@router.get("/", response_model=List[DocumentSchema])
async def read_documents(
    skip: int = 0,
    limit: int = 100,
    db: AsyncSession = Depends(deps.get_db),
    current_user: User = Depends(deps.get_current_active_user)
) -> List[DocumentSchema]:
    stmt = select(Document).offset(skip).limit(limit)
    result = await db.execute(stmt)
    documents = result.scalars().all()
    return list(documents)

@router.delete("/{document_id}")
async def delete_document(
    document_id: int,
    db: AsyncSession = Depends(deps.get_db),
    current_user: User = Depends(deps.get_current_active_user)
):
    stmt = select(Document).where(Document.id == document_id)
    result = await db.execute(stmt)
    document = result.scalar_one_or_none()
    
    if not document:
        raise HTTPException(status_code=404, detail="Document not found")
        
    if document.uploaded_by_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not authorized to delete this document")
        
    try:
        if os.path.exists(document.file_path):
            os.remove(document.file_path)
    except Exception as e:
        print(f"Error deleting file: {e}")
        
    await db.delete(document)
    await db.commit()
    
    return {"status": "success", "message": "Document deleted successfully"}
