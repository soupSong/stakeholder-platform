from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import func
from app.database import get_db
from app.models import Teacher, School, AuditLog
from app.schemas import TeacherCreate, TeacherUpdate, TeacherResponse, AuditLogResponse
from app.utils import log_create, log_update, log_action
from uuid import UUID
import re


router = APIRouter(prefix="/teachers", tags=["Teachers"])

def generate_teacher_id(db: Session, name: str, school_code: str) -> tuple[int, str]:
    max_serial = db.query(func.max(Teacher.serial_number)).scalar()
    serial = (max_serial or 0) + 1

    first_name = name.strip().split()[0]
    first_name_clean = re.sub(r'[^A-Za-z0-9]', '', first_name)

    teacher_id_code = f"T{serial}-{school_code}-{first_name_clean }"
    return serial, teacher_id_code


@router.post("/", response_model=TeacherResponse, status_code=201)
def create_teacher(teacher: TeacherCreate, db: Session = Depends(get_db)):
    school = db.query(School).filter(School.id == teacher.school_id).first()
    if not school:
        raise HTTPException(status_code=404, detail="School not found")

    serial, teacher_id_code = generate_teacher_id(db, teacher.name, school.code)

    new_teacher = Teacher(
        name=teacher.name,
        serial_number=serial,
        teacher_id_code=teacher_id_code,
        school_id=teacher.school_id,
        is_principal=teacher.is_principal
    )
    db.add(new_teacher)
    db.flush()

    log_create(db, "teacher", new_teacher.id, {
        "name": teacher.name,
        "school_id": str(teacher.school_id),
        "teacher_id_code": teacher_id_code,
        "is_principal": teacher.is_principal
    })

    db.commit()


    db.refresh(new_teacher)
    return new_teacher


@router.get("/", response_model=list[TeacherResponse])
def get_all_teachers(include_archived: bool = False, db: Session = Depends(get_db)):
    query = db.query(Teacher)
    if not include_archived:
        query = query.filter(Teacher.is_archived == False)
    return query.all()


@router.get("/{teacher_id}", response_model=TeacherResponse)
def get_teacher(teacher_id: UUID, db: Session = Depends(get_db)):
    teacher = db.query(Teacher).filter(Teacher.id == teacher_id).first()
    if not teacher:
        raise HTTPException(status_code=404, detail="Teacher not found")
    return teacher

@router.get("/{teacher_id}/history", response_model=list[AuditLogResponse])
def get_teacher_history(teacher_id: UUID, db: Session = Depends(get_db)):
    teacher = db.query(Teacher).filter(Teacher.id == teacher_id).first()
    if not teacher:
        raise HTTPException(status_code=404, detail="Teacher not found")

    return db.query(AuditLog).filter(
        AuditLog.entity_type == "teacher",
        AuditLog.entity_id == teacher_id
    ).order_by(AuditLog.changed_at).all()


@router.put("/{teacher_id}", response_model=TeacherResponse)
def update_teacher(teacher_id: UUID, teacher_data: TeacherUpdate, db: Session = Depends(get_db)):
    teacher = db.query(Teacher).filter(Teacher.id == teacher_id).first()
    if not teacher:
        raise HTTPException(status_code=404, detail="Teacher not found")

    if teacher_data.name is not None:
        log_update(db, "teacher", teacher.id, "name", teacher.name, teacher_data.name)
        teacher.name = teacher_data.name
        school = db.query(School).filter(School.id == teacher.school_id).first()
        # teacher.teacher_id_code = f"T{teacher.serial_number}-{school.code}-{teacher_data.name}" #We don't want this to update when teacher name changes, as it will be used as a unique identifier for the teacher

    if teacher_data.is_principal is not None:
        log_update(db, "teacher", teacher.id, "is_principal", teacher.is_principal, teacher_data.is_principal)
        teacher.is_principal = teacher_data.is_principal

    db.commit()
    db.refresh(teacher)
    return teacher


@router.patch("/{teacher_id}/archive", response_model=TeacherResponse)
def archive_teacher(teacher_id: UUID, db: Session = Depends(get_db)):
    teacher = db.query(Teacher).filter(Teacher.id == teacher_id).first()
    if not teacher:
        raise HTTPException(status_code=404, detail="Teacher not found")

    teacher.is_archived = True
    log_action(db, "teacher", teacher.id, "archive")
    db.commit()
    db.refresh(teacher)
    return teacher

@router.patch("/{teacher_id}/restore", response_model=TeacherResponse)
def restore_teacher(teacher_id: UUID, db: Session = Depends(get_db)):
    teacher = db.query(Teacher).filter(Teacher.id == teacher_id).first()
    if not teacher:
        raise HTTPException(status_code=404, detail="Teacher not found")

    teacher.is_archived = False
    log_action(db, "teacher", teacher.id, "restore")
    db.commit()
    db.refresh(teacher)
    return teacher

@router.delete("/{teacher_id}", status_code=204)
def delete_teacher(teacher_id: UUID, db: Session = Depends(get_db)):
    teacher = db.query(Teacher).filter(Teacher.id == teacher_id).first()
    if not teacher:
        raise HTTPException(status_code=404, detail="Teacher not found")

    log_action(db, "teacher", teacher.id, "delete")
    db.delete(teacher)
    db.commit()