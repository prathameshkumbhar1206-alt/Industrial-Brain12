from pydantic import BaseModel
from typing import Optional
from datetime import datetime

class DocumentBase(BaseModel):
    title: str
    file_type: str
    status: Optional[str] = "PENDING"

class DocumentCreate(DocumentBase):
    file_path: str

class DocumentInDBBase(DocumentBase):
    id: int
    upload_date: datetime
    uploaded_by_id: int
    file_path: str

    model_config = {"from_attributes": True}

class Document(DocumentInDBBase):
    pass
