from pydantic import BaseModel
from datetime import datetime
from uuid import UUID

class SchoolCreate(BaseModel):
    name: str
    code: str
    region_id: UUID

class SchoolUpdate(BaseModel):
    name: str | None = None
    code: str | None = None

class SchoolResponse(BaseModel):
    id: UUID
    serial_number: int
    name: str
    code: str
    school_id_code: str
    region_id: UUID
    is_archived: bool
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True