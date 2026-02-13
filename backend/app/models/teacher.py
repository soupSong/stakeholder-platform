from sqlalchemy import Column, String, DateTime, Boolean, Integer, ForeignKey
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship
from app.database import Base
import uuid
from datetime import datetime, timezone


class Teacher(Base):
    __tablename__ = "teachers"

    id = Column(UUID(as_uuid = True), primary_key = True, default = uuid.uuid4)
    name = Column(String, nullable = False)
    serial_number = Column(Integer, nullable=False, unique=True)
    teacher_id_code = Column(String, nullable=False, unique=True)

    school_id = Column(UUID(as_uuid=True), ForeignKey("schools.id"), nullable=False)

    is_principal = Column(Boolean, default=False, nullable=False)
    is_archived = Column(Boolean, default=False, nullable=False)

    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    updated_at = Column(DateTime,
                        default=lambda: datetime.now(timezone.utc),
                        onupdate=lambda: datetime.now(timezone.utc))
    
    school = relationship("School", back_populates="teachers")