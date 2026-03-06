from sqlalchemy import Column, Integer, String, DateTime, Boolean, ForeignKey, Enum
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship
from app.database import Base
import uuid
from datetime import datetime, timezone
from sqlalchemy import UniqueConstraint

from app.models.enums import GradeEnum

class Classroom(Base):
    __tablename__ = "classrooms"


    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    serial_number = Column(Integer, nullable=False, unique=True)
    grade_one_year = Column(Integer, nullable=False)
    current_grade = Column(
        Enum(GradeEnum, name="grade_enum"),
        nullable=False
    )
    section = Column(String, nullable=True)
    classroom_id_code = Column(String, nullable=False, unique=True)
    is_archived = Column(Boolean, default=False, nullable=False)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    updated_at = Column(DateTime, default=lambda: datetime.now(timezone.utc),
                        onupdate=lambda: datetime.now(timezone.utc))


    school_id = Column(UUID(as_uuid=True), ForeignKey("schools.id"), nullable=False)
    class_teacher_id = Column(UUID(as_uuid=True), ForeignKey("teachers.id"), nullable=True)

    school = relationship("School", back_populates="classrooms")
    class_teacher = relationship("Teacher")
    students = relationship("Student", back_populates="classroom")