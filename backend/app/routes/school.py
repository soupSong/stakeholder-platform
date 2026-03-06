from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import func
from app.database import get_db
from app.models import School, Region, AuditLog, Classroom
from app.schemas import SchoolCreate, SchoolUpdate, SchoolResponse, AuditLogResponse
from app.utils import log_create, log_update, log_action
from uuid import UUID

router = APIRouter(prefix="/schools", tags=["Schools"])

def generate_school_id(db: Session, name: str, code: str) -> tuple[int, str]:
    max_serial = db.query(func.max(School.serial_number)).scalar()
    serial = (max_serial or 0) + 1
    school_id_code = f"SH{serial}-{code}-{name}"
    return serial, school_id_code

@router.post("/", response_model=SchoolResponse, status_code=201)
def create_school(school: SchoolCreate, db: Session = Depends(get_db)):
    region = db.query(Region).filter(Region.id == school.region_id).first()
    if not region:
        raise HTTPException(status_code=404, detail="Region not found")

    existing = db.query(School).filter(School.code == school.code).first()
    if existing:
        raise HTTPException(status_code=400, detail="School with this code already exists")

    serial, school_id_code = generate_school_id(db, school.name, school.code)

    new_school = School(
        serial_number=serial,
        name=school.name,
        code=school.code,
        school_id_code=school_id_code,
        region_id=school.region_id
    )
    db.add(new_school)
    db.flush()

    log_create(db, "school", new_school.id, {
        "name": school.name,
        "code": school.code,
        "region_id": str(school.region_id),
        "school_id_code": school_id_code
    })
    db.commit()
    db.refresh(new_school)
    return new_school

@router.get("/", response_model=list[SchoolResponse])
def get_all_schools(include_archived: bool = False, db: Session = Depends(get_db)):
    query = db.query(School)
    if not include_archived:
        query = query.filter(School.is_archived == False)
    return query.all()

@router.get("/code/{code}", response_model=SchoolResponse)
def get_school_by_code(code: str, db: Session = Depends(get_db)):
    school = db.query(School).filter(School.code == code).first()
    if not school:
        raise HTTPException(status_code=404, detail="School not found")
    return school

@router.get("/{school_id}", response_model=SchoolResponse)
def get_school(school_id: UUID, db: Session = Depends(get_db)):
    school = db.query(School).filter(School.id == school_id).first()
    if not school:
        raise HTTPException(status_code=404, detail="School not found")
    return school

@router.get("/{school_id}/history", response_model=list[AuditLogResponse])
def get_school_history(school_id: UUID, db: Session = Depends(get_db)):
    return db.query(AuditLog).filter(
        AuditLog.entity_type == "school",
        AuditLog.entity_id == school_id
    ).order_by(AuditLog.changed_at).all()

@router.put("/{school_id}", response_model=SchoolResponse)
def update_school(school_id: UUID, school_data: SchoolUpdate, db: Session = Depends(get_db)):
    school = db.query(School).filter(School.id == school_id).first()
    if not school:
        raise HTTPException(status_code=404, detail="School not found")

    if school_data.name is not None:
        log_update(db, "school", school.id, "name", school.name, school_data.name)
        school.name = school_data.name
        school.school_id_code = f"SH{school.serial_number}-{school.code}-{school_data.name}"
    if school_data.code is not None:
        log_update(db, "school", school.id, "code", school.code, school_data.code)
        school.code = school_data.code
        school.school_id_code = f"SH{school.serial_number}-{school_data.code}-{school.name}"
    if school_data.allows_multi_class_teachers is not None:
        # Prevent disabling if any teacher is already assigned to multiple active classrooms
        if school_data.allows_multi_class_teachers == False:            
            multi_assigned = db.query(Classroom.class_teacher_id)\
                .filter(
                    Classroom.school_id == school_id,
                    Classroom.is_archived == False,
                    Classroom.class_teacher_id != None
                )\
                .group_by(Classroom.class_teacher_id)\
                .having(func.count(Classroom.id) > 1)\
                .first()
            
            if multi_assigned:
                raise HTTPException(
                    400,
                    "Cannot disable multi-class teachers: at least one teacher is currently assigned to multiple active classrooms. Reassign them first."
                )

        log_update(db, "school", school.id, "allows_multi_class_teachers", school.allows_multi_class_teachers, school_data.allows_multi_class_teachers)
        school.allows_multi_class_teachers = school_data.allows_multi_class_teachers

    db.commit()
    db.refresh(school)
    return school

@router.patch("/{school_id}/archive", response_model=SchoolResponse)
def archive_school(school_id: UUID, db: Session = Depends(get_db)):
    school = db.query(School).filter(School.id == school_id).first()
    if not school:
        raise HTTPException(status_code=404, detail="School not found")

    school.is_archived = True
    log_action(db, "school", school.id, "archive")
    db.commit()
    db.refresh(school)
    return school

@router.patch("/{school_id}/restore", response_model=SchoolResponse)
def restore_school(school_id: UUID, db: Session = Depends(get_db)):
    school = db.query(School).filter(School.id == school_id).first()
    if not school:
        raise HTTPException(status_code=404, detail="School not found")

    school.is_archived = False
    log_action(db, "school", school.id, "restore")
    db.commit()
    db.refresh(school)
    return school

@router.delete("/{school_id}", status_code=204)
def delete_school(school_id: UUID, db: Session = Depends(get_db)):
    school = db.query(School).filter(School.id == school_id).first()
    if not school:
        raise HTTPException(status_code=404, detail="School not found")

    log_action(db, "school", school.id, "delete")
    db.delete(school)
    db.commit()
    return None