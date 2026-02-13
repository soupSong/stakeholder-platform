from pydantic import BaseModel
from datetime import datetime
from uuid import UUID

class RegionCreate(BaseModel):
    name: str
    code: str

class RegionUpdate(BaseModel):
    name: str | None = None
    code: str | None = None

class RegionResponse(BaseModel):
    id: UUID
    name: str
    code: str
    is_archived: bool
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True