
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import SessionLocal
from app.models import Enrollment, Student, Course
from app.schemas import EnrollmentCreate

router = APIRouter()


# =================================
# DATABASE CONNECTION
# =================================

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


# =================================
# GET - ALL ENROLLMENTS
# =================================

@router.get("/enrollments/")
def get_enrollments(db: Session = Depends(get_db)):

    records = (
        db.query(Enrollment, Student, Course)
        .join(Student, Enrollment.student_id == Student.id)
        .join(Course, Enrollment.course_id == Course.id)
        .all()
    )

    return [
        {
            "id": enrollment.id,
            "student_id": enrollment.student_id,
            "student_name": student.name,
            "course_id": enrollment.course_id,
            "course_name": course.course_name,
            "enrollment_status": enrollment.enrollment_status
        }
        for enrollment, student, course in records
    ]


# =================================
# POST - ADD ENROLLMENT
# =================================

@router.post("/enrollments/")
def create_enrollment(
    enrollment_data: EnrollmentCreate,
    db: Session = Depends(get_db)
):

    student = db.query(Student).filter(
        Student.id == enrollment_data.student_id
    ).first()

    if not student:
        raise HTTPException(
            status_code=404,
            detail="Student not found"
        )

    course = db.query(Course).filter(
        Course.id == enrollment_data.course_id
    ).first()

    if not course:
        raise HTTPException(
            status_code=404,
            detail="Course not found"
        )

    existing = db.query(Enrollment).filter(
        Enrollment.student_id == enrollment_data.student_id,
        Enrollment.course_id == enrollment_data.course_id
    ).first()

    if existing:
        raise HTTPException(
            status_code=400,
            detail="This student is already enrolled in this course"
        )

    new_enrollment = Enrollment(
        student_id=student.id,
        course_id=course.id,
        enrollment_status=enrollment_data.enrollment_status
    )

    db.add(new_enrollment)
    db.commit()
    db.refresh(new_enrollment)

    return {
        "message": "Enrollment added successfully",
        "id": new_enrollment.id,
        "student_id": student.id,
        "student_name": student.name,
        "course_id": course.id,
        "course_name": course.course_name,
        "enrollment_status": new_enrollment.enrollment_status
    }


# =================================
# PUT - UPDATE ENROLLMENT
# =================================

@router.put("/enrollments/{enrollment_id}")
def update_enrollment(
    enrollment_id: int,
    enrollment_data: EnrollmentCreate,
    db: Session = Depends(get_db)
):

    enrollment = db.query(Enrollment).filter(
        Enrollment.id == enrollment_id
    ).first()

    if not enrollment:
        raise HTTPException(
            status_code=404,
            detail="Enrollment not found"
        )

    student = db.query(Student).filter(
        Student.id == enrollment_data.student_id
    ).first()

    if not student:
        raise HTTPException(
            status_code=404,
            detail="Student not found"
        )

    course = db.query(Course).filter(
        Course.id == enrollment_data.course_id
    ).first()

    if not course:
        raise HTTPException(
            status_code=404,
            detail="Course not found"
        )

    duplicate = db.query(Enrollment).filter(
        Enrollment.student_id == student.id,
        Enrollment.course_id == course.id,
        Enrollment.id != enrollment_id
    ).first()

    if duplicate:
        raise HTTPException(
            status_code=400,
            detail="This student is already enrolled in this course"
        )

    enrollment.student_id = student.id
    enrollment.course_id = course.id
    enrollment.enrollment_status = enrollment_data.enrollment_status

    db.commit()
    db.refresh(enrollment)

    return {
        "message": "Enrollment updated successfully",
        "id": enrollment.id,
        "student_id": student.id,
        "student_name": student.name,
        "course_id": course.id,
        "course_name": course.course_name,
        "enrollment_status": enrollment.enrollment_status
    }
