from pydantic import BaseModel
from datetime import datetime
from uuid import UUID

from app.models.enums import GenderEnum


class StudentCreate(BaseModel):
    name: str
    classroom_id: UUID
    gender: GenderEnum


class StudentUpdate(BaseModel):
    name: str | None = None
    gender: GenderEnum | None = None


class StudentTransfer(BaseModel):
    to_classroom_id: UUID


class TransferHistoryResponse(BaseModel):
    id: UUID
    student_id: UUID
    from_classroom_id: UUID
    to_classroom_id: UUID
    transferred_at: datetime

    class Config:
        from_attributes = True


class StudentResponse(BaseModel):
    id: UUID
    name: str
    serial_number: int
    student_id_code: str
    classroom_id: UUID
    is_archived: bool
    created_at: datetime
    updated_at: datetime
    gender: GenderEnum

    class Config:
        from_attributes = True