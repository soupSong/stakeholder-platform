from fastapi import FastAPI, Depends
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text
from app.database import get_db, engine, Base
from app.routes import region_router, school_router, teacher_router, classroom_router, student_router
from sqlalchemy.orm import Session

app = FastAPI(title="Stakeholder Platform API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(region_router)
app.include_router(school_router)
app.include_router(teacher_router)
app.include_router(classroom_router)
app.include_router(student_router)

@app.get("/")
def root():
    return {"message": "Stakeholder Platform API is running"}

@app.get("/test-db")
def test_db(db: Session = Depends(get_db)):
    result = db.execute(text("SELECT 1"))
    return {"database": "connected", "result": result.scalar()}