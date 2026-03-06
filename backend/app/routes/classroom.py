from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import func
from app.database import get_db
from app.models import Classroom, School, Teacher, AuditLog
from app.schemas import ClassroomCreate, ClassroomUpdate, ClassroomResponse, AuditLogResponse
from app.utils import log_create, log_update, log_action
from uuid import UUID

router = APIRouter(prefix="/classrooms", tags=["Classrooms"])

def generate_classroom_id(db: Session, school_code: str, grade_one_year: int, section: str | None) -> tuple[int, str]:
    max_serial = db.query(func.max(Classroom.serial_number)).scalar()
    serial = (max_serial or 0) + 1
    section_part = section if section else ""
    classroom_id_code = f"CL{serial}-{school_code}-{grade_one_year}{section_part}"
    return serial, classroom_id_code

@router.post("/", response_model=ClassroomResponse, status_code=201)
def create_classroom(classroom: ClassroomCreate, db: Session = Depends(get_db)):

    # 1)Check if classroom already exists (not archived)
    exists = db.query(Classroom).filter(
        Classroom.school_id == classroom.school_id,
        Classroom.grade_one_year == classroom.grade_one_year,
        Classroom.section == classroom.section,
        Classroom.is_archived == False
    ).first()

    if exists:
        raise HTTPException(
            status_code=409,
            detail="Classroom already exists for this school/year/section"
        )
    
    # Check if there is already a class teacher Id that exists
    # 2) Validate teacher (if provided)
    if classroom.class_teacher_id is not None:
        teacher = db.query(Teacher).filter(Teacher.id == classroom.class_teacher_id).first()
        if not teacher:
            raise HTTPException(404, "Teacher not found")
        if teacher.school_id != classroom.school_id:
            raise HTTPException(400, "Teacher does not belong to this school")

        # 3) Teacher already assigned as class teacher (active classroom)?
        teacher_busy = db.query(Classroom).filter(
            Classroom.class_teacher_id == classroom.class_teacher_id,
            Classroom.is_archived == False
        ).first()
        if teacher_busy:
            school = db.query(School).filter(School.id == classroom.school_id).first()
            if not school.allows_multi_class_teachers:
                raise HTTPException(409, "Teacher is already assigned as a class teacher to another active classroom")
        
    
    # Continue creation process
    school = db.query(School).filter(School.id == classroom.school_id).first()
    if not school:
        raise HTTPException(status_code=404, detail="School not found")

    serial, classroom_id_code = generate_classroom_id(
        db, school.code, classroom.grade_one_year, classroom.section
    )

    new_classroom = Classroom(
        serial_number=serial,
        grade_one_year=classroom.grade_one_year,
        current_grade=classroom.current_grade,
        section=classroom.section,
        classroom_id_code=classroom_id_code,
        school_id=classroom.school_id,
        class_teacher_id=classroom.class_teacher_id
    )
    db.add(new_classroom)
    db.flush()

    log_create(db, "classroom", new_classroom.id, {
        "grade_one_year": classroom.grade_one_year,
        "current_grade": classroom.current_grade,
        "section": classroom.section,
        "class_teacher_id": classroom.class_teacher_id
    })

    db.commit()
    db.refresh(new_classroom)
    return new_classroom

@router.get("/", response_model=list[ClassroomResponse])
def get_all_classrooms(include_archived: bool = False, db: Session = Depends(get_db)):
    query = db.query(Classroom)
    if not include_archived:
        query = query.filter(Classroom.is_archived == False)
    return query.all()

@router.get("/{classroom_id}", response_model=ClassroomResponse)
def get_classroom(classroom_id: UUID, db: Session = Depends(get_db)):
    classroom = db.query(Classroom).filter(Classroom.id == classroom_id).first()
    if not classroom:
        raise HTTPException(status_code=404, detail="Classroom not found")
    return classroom

@router.get("/{classroom_id}/history", response_model=list[AuditLogResponse])
def get_classroom_history(classroom_id: UUID, db: Session = Depends(get_db)):
    classroom = db.query(Classroom).filter(Classroom.id == classroom_id).first()
    if not classroom:
        raise HTTPException(status_code=404, detail="Classroom not found")

    return db.query(AuditLog).filter(
        AuditLog.entity_type == "classroom",
        AuditLog.entity_id == classroom_id
    ).order_by(AuditLog.changed_at).all()

@router.put("/{classroom_id}", response_model=ClassroomResponse)
def update_classroom(classroom_id: UUID, classroom_data: ClassroomUpdate, db: Session = Depends(get_db)):
    classroom = db.query(Classroom).filter(Classroom.id == classroom_id).first()
    if not classroom:
        raise HTTPException(status_code=404, detail="Classroom not found")

    if classroom_data.section is not None:
        log_update(db, "classroom", classroom.id, "section", classroom.section, classroom_data.section)
        classroom.section = classroom_data.section
        school = db.query(School).filter(School.id == classroom.school_id).first()
        section_part = classroom_data.section if classroom_data.section else ""
        classroom.classroom_id_code = f"CL{classroom.serial_number}-{school.code}-{classroom.grade_one_year}{section_part}"

    if classroom_data.class_teacher_id is not None:
        teacher = db.query(Teacher).filter(Teacher.id == classroom_data.class_teacher_id).first()
        if not teacher:
            raise HTTPException(status_code=404, detail="Teacher not found")
        if teacher.school_id != classroom.school_id:
            raise HTTPException(status_code=400, detail="Teacher does not belong to this school")
        # NEW: Check if teacher is already assigned to another active classroom
        teacher_busy = db.query(Classroom).filter(
            Classroom.class_teacher_id == classroom_data.class_teacher_id,
            Classroom.is_archived == False,
            Classroom.id != classroom_id
        ).first()
        if teacher_busy:
            school = db.query(School).filter(School.id == classroom.school_id).first()
            if not school.allows_multi_class_teachers:
                raise HTTPException(409, "Teacher is already assigned as a class teacher to another active classroom")
        

        log_update(db, "classroom", classroom.id, "class_teacher_id", classroom.class_teacher_id, classroom_data.class_teacher_id)
        classroom.class_teacher_id = classroom_data.class_teacher_id

    if classroom_data.current_grade is not None:
        classroom.current_grade = classroom_data.current_grade

    db.commit()
    db.refresh(classroom)
    return classroom

@router.patch("/{classroom_id}/archive", response_model=ClassroomResponse)
def archive_classroom(classroom_id: UUID, db: Session = Depends(get_db)):
    classroom = db.query(Classroom).filter(Classroom.id == classroom_id).first()
    if not classroom:
        raise HTTPException(status_code=404, detail="Classroom not found")

    classroom.is_archived = True
    log_action(db, "classroom", classroom.id, "archive")
    db.commit()
    db.refresh(classroom)
    return classroom

@router.patch("/{classroom_id}/restore", response_model=ClassroomResponse)
def restore_classroom(classroom_id: UUID, db: Session = Depends(get_db)):
    classroom = db.query(Classroom).filter(Classroom.id == classroom_id).first()
    if not classroom:
        raise HTTPException(status_code=404, detail="Classroom not found")

    classroom.is_archived = False
    log_action(db, "classroom", classroom.id, "restore")
    db.commit()
    db.refresh(classroom)
    return classroom

@router.delete("/{classroom_id}", status_code=204)
def delete_classroom(classroom_id: UUID, db: Session = Depends(get_db)):
    classroom = db.query(Classroom).filter(Classroom.id == classroom_id).first()
    if not classroom:
        raise HTTPException(status_code=404, detail="Classroom not found")

    log_action(db, "classroom", classroom.id, "delete")
    db.delete(classroom)
    db.commit()
    return None