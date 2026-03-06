from sqlalchemy import Column, Enum, String, DateTime, Boolean, Integer, ForeignKey
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship
from app.database import Base
import uuid
from datetime import datetime, timezone

from app.models.enums import GenderEnum


class Student(Base):
    __tablename__ = "students"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    name = Column(String, nullable=False)
    serial_number = Column(Integer, nullable=False, unique=True)
    student_id_code = Column(String, nullable=False, unique=True)
    gender = Column(
        Enum(GenderEnum, name="gender_enum"),
        nullable=False
    )

    classroom_id = Column(UUID(as_uuid=True), ForeignKey("classrooms.id"), nullable=False)

    is_archived = Column(Boolean, default=False, nullable=False)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    updated_at = Column(DateTime, default=lambda: datetime.now(timezone.utc),
                        onupdate=lambda: datetime.now(timezone.utc))

    classroom = relationship("Classroom", back_populates="students")
    transfer_history = relationship("TransferHistory", back_populates="student")


class TransferHistory(Base):
    __tablename__ = "transfer_history"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    student_id = Column(UUID(as_uuid=True), ForeignKey("students.id"), nullable=False)
    from_classroom_id = Column(UUID(as_uuid=True), ForeignKey("classrooms.id"), nullable=False)
    to_classroom_id = Column(UUID(as_uuid=True), ForeignKey("classrooms.id"), nullable=False)
    transferred_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    student = relationship("Student", back_populates="transfer_history")
    from_classroom = relationship("Classroom", foreign_keys=[from_classroom_id])
    to_classroom = relationship("Classroom", foreign_keys=[to_classroom_id])