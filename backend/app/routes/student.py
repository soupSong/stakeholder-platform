from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import func
from app.database import get_db
from app.models import Student, Classroom, TransferHistory, AuditLog
from app.schemas import StudentCreate, StudentUpdate, StudentResponse, StudentTransfer, TransferHistoryResponse, AuditLogResponse
from app.utils import log_create, log_update, log_action
from uuid import UUID

router = APIRouter(prefix="/students", tags=["Students"])

def generate_student_id(db: Session, name: str) -> tuple[int, str]:
    max_serial = db.query(func.max(Student.serial_number)).scalar()
    serial = (max_serial or 0) + 1
    student_id_code = f"S{serial}-{name}"
    return serial, student_id_code

@router.post("/", response_model=StudentResponse, status_code=201)
def create_student(student: StudentCreate, db: Session = Depends(get_db)):
    classroom = db.query(Classroom).filter(Classroom.id == student.classroom_id).first()
    if not classroom:
        raise HTTPException(status_code=404, detail="Classroom not found")

    serial, student_id_code = generate_student_id(db, student.name)

    new_student = Student(
        name=student.name,
        serial_number=serial,
        student_id_code=student_id_code,
        classroom_id=student.classroom_id,
        gender=student.gender
    )
    db.add(new_student)
    db.flush()
    log_create(db, "student", new_student.id, {
        "name": student.name,
        "classroom_id": str(student.classroom_id),
        "student_id_code": student_id_code,
        "gender": student.gender.value
    })
    db.commit()
    db.refresh(new_student)
    return new_student

@router.get("/", response_model=list[StudentResponse])
def get_all_students(include_archived: bool = False, db: Session = Depends(get_db)):
    query = db.query(Student)
    if not include_archived:
        query = query.filter(Student.is_archived == False)
    return query.all()

@router.get("/{student_id}", response_model=StudentResponse)
def get_student(student_id: UUID, db: Session = Depends(get_db)):
    student = db.query(Student).filter(Student.id == student_id).first()
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")
    return student

@router.get("/{student_id}/history", response_model=list[AuditLogResponse])
def get_student_history(student_id: UUID, db: Session = Depends(get_db)):
    return db.query(AuditLog).filter(
        AuditLog.entity_type == "student",
        AuditLog.entity_id == student_id
    ).order_by(AuditLog.changed_at).all()

@router.put("/{student_id}", response_model=StudentResponse)
def update_student(student_id: UUID, student_data: StudentUpdate, db: Session = Depends(get_db)):
    student = db.query(Student).filter(Student.id == student_id).first()
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")

    if student_data.name is not None:
        log_update(db, "student", student.id, "name", student.name, student_data.name)
        student.name = student_data.name
        # student.student_id_code = f"S{student.serial_number}-{student_data.name}"
    if student_data.gender is not None:
        log_update(db, "student", student.id, "gender", student.gender, student_data.gender)
        student.gender = student_data.gender

    db.commit()
    db.refresh(student)
    return student

@router.patch("/{student_id}/transfer", response_model=StudentResponse)
def transfer_student(student_id: UUID, transfer: StudentTransfer, db: Session = Depends(get_db)):
    student = db.query(Student).filter(Student.id == student_id).first()
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")

    new_classroom = db.query(Classroom).filter(Classroom.id == transfer.to_classroom_id).first()
    if not new_classroom:
        raise HTTPException(status_code=404, detail="Target classroom not found")

    if student.classroom_id == transfer.to_classroom_id:
        raise HTTPException(status_code=400, detail="Student is already in this classroom")

    history = TransferHistory(
        student_id=student.id,
        from_classroom_id=student.classroom_id,
        to_classroom_id=transfer.to_classroom_id
    )
    db.add(history)

    student.classroom_id = transfer.to_classroom_id

    db.commit()
    db.refresh(student)
    return student

@router.get("/{student_id}/transfers", response_model=list[TransferHistoryResponse])
def get_transfer_history(student_id: UUID, db: Session = Depends(get_db)):
    student = db.query(Student).filter(Student.id == student_id).first()
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")

    return db.query(TransferHistory).filter(
        TransferHistory.student_id == student_id
    ).order_by(TransferHistory.transferred_at).all()

@router.patch("/{student_id}/archive", response_model=StudentResponse)
def archive_student(student_id: UUID, db: Session = Depends(get_db)):
    student = db.query(Student).filter(Student.id == student_id).first()
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")

    student.is_archived = True
    log_action(db, "student", student.id, "archive")
    db.commit()
    db.refresh(student)
    return student

@router.patch("/{student_id}/restore", response_model=StudentResponse)
def restore_student(student_id: UUID, db: Session = Depends(get_db)):
    student = db.query(Student).filter(Student.id == student_id).first()
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")

    student.is_archived = False
    log_action(db, "student", student.id, "restore")
    db.commit()
    db.refresh(student)
    return student

@router.delete("/{student_id}", status_code=204)
def delete_student(student_id: UUID, db: Session = Depends(get_db)):
    student = db.query(Student).filter(Student.id == student_id).first()
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")

    log_action(db, "student", student.id, "delete")
    db.delete(student)
    db.commit()
    return None