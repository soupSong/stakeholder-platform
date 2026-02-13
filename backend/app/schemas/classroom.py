from pydantic import BaseModel
from datetime import datetime
from uuid import UUID
from app.models.enums import GradeEnum


class ClassroomCreate(BaseModel):
    grade_one_year: int
    section: str | None = None
    school_id: UUID
    class_teacher_id: UUID | None = None
    current_grade: GradeEnum


class ClassroomUpdate(BaseModel):
    section: str | None = None
    class_teacher_id: UUID | None = None
    current_grade: GradeEnum | None = None


class ClassroomResponse(BaseModel):
    id: UUID
    serial_number: int
    classroom_id_code: str

    grade_one_year: int
    section: str | None
    current_grade: GradeEnum

    school_id: UUID
    class_teacher_id: UUID | None

    is_archived: bool

    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True
