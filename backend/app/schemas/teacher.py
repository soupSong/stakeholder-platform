from pydantic import BaseModel
from datetime import datetime
from uuid import UUID



class TeacherCreate(BaseModel):
    name: str
    school_id: UUID
    is_principal: bool = False


class TeacherUpdate(BaseModel):
    name: str | None = None
    is_principal: bool | None = None


class TeacherResponse(BaseModel):
    id: UUID
    name: str
    serial_number: int
    teacher_id_code: str

    school_id: UUID

    is_principal: bool
    is_archived: bool

    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True