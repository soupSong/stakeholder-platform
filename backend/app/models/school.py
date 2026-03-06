from sqlalchemy import Column, String, DateTime, Boolean, Integer, ForeignKey, Enum
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship
from app.database import Base
import uuid
from datetime import datetime, timezone

class School(Base):
    __tablename__ = "schools"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    serial_number = Column(Integer, nullable=False, unique=True)
    name = Column(String, nullable=False)
    code = Column(String, nullable=False, unique=True)
    school_id_code = Column(String, nullable=False, unique=True)
    region_id = Column(UUID(as_uuid=True), ForeignKey("regions.id"), nullable=False)

    is_archived = Column(Boolean, default=False, nullable=False)
    allows_multi_class_teachers = Column(Boolean, default=False, nullable=False)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    updated_at = Column(DateTime, default=lambda: datetime.now(timezone.utc),
                        onupdate=lambda: datetime.now(timezone.utc))

    region = relationship("Region", back_populates="schools")
    teachers = relationship("Teacher", back_populates="school")
    classrooms = relationship("Classroom", back_populates="school")