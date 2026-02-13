from pydantic import BaseModel
from datetime import datetime
from uuid import UUID


class AuditLogResponse(BaseModel):
    id: UUID
    entity_type: str
    entity_id: UUID
    action: str
    field_name: str | None
    old_value: str | None
    new_value: str | None
    changed_at: datetime

    class Config:
        from_attributes = True