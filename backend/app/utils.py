from sqlalchemy.orm import Session
from app.models.audit_log import AuditLog


def log_create(db: Session, entity_type: str, entity_id, fields: dict):
    for field_name, new_value in fields.items():
        db.add(AuditLog(
            entity_type=entity_type,
            entity_id=entity_id,
            action="create",
            field_name=field_name,
            old_value=None,
            new_value=str(new_value)
        ))


def log_update(db: Session, entity_type: str, entity_id, field_name: str, old_value, new_value):
    if str(old_value) != str(new_value):
        db.add(AuditLog(
            entity_type=entity_type,
            entity_id=entity_id,
            action="update",
            field_name=field_name,
            old_value=str(old_value),
            new_value=str(new_value)
        ))


def log_action(db: Session, entity_type: str, entity_id, action: str):
    db.add(AuditLog(
        entity_type=entity_type,
        entity_id=entity_id,
        action=action,
        field_name=None,
        old_value=None,
        new_value=None
    ))