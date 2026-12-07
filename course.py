
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import SessionLocal
from app.models import Course
from app.schemas import CourseCreate, CourseUpdate

router = APIRouter()


# DATABASE CONNECTION
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


# =================================
# GET - ALL COURSES
# =================================

@router.get("/courses/")
def get_courses(db: Session = Depends(get_db)):

    courses = db.query(Course).all()

    return [
        {
            "id": course.id,
            "name": course.course_name,
            "category": course.category or "Other",
            "duration": course.duration,
            "price": course.price or 0,
            "status": course.status or "Active"
        }
        for course in courses
    ]


# =================================
# POST - ADD COURSE
# =================================

@router.post("/courses/")
def create_course(
    course: CourseCreate,
    db: Session = Depends(get_db)
):

    existing_course = db.query(Course).filter(
        Course.course_name == course.name
    ).first()

    if existing_course:
        raise HTTPException(
            status_code=400,
            detail="Course already exists"
        )

    new_course = Course(
        course_name=course.name,
        category=course.category,
        duration=course.duration,
        price=course.price,
        status=course.status
    )

    db.add(new_course)
    db.commit()
    db.refresh(new_course)

    return {
        "message": "Course added successfully",
        "id": new_course.id,
        "name": new_course.course_name,
        "category": new_course.category,
        "duration": new_course.duration,
        "price": new_course.price,
        "status": new_course.status
    }


# =================================
# PUT - UPDATE COURSE
# =================================

@router.put("/courses/{course_id}")
def update_course(
    course_id: int,
    course_data: CourseUpdate,
    db: Session = Depends(get_db)
):

    course = db.query(Course).filter(
        Course.id == course_id
    ).first()

    if course is None:
        raise HTTPException(
            status_code=404,
            detail="Course not found"
        )

    duplicate = db.query(Course).filter(
        Course.course_name == course_data.name,
        Course.id != course_id
    ).first()

    if duplicate:
        raise HTTPException(
            status_code=400,
            detail="Course name already exists"
        )

    course.course_name = course_data.name
    course.category = course_data.category
    course.duration = course_data.duration
    course.price = course_data.price
    course.status = course_data.status

    db.commit()
    db.refresh(course)

    return {
        "message": "Course updated successfully",
        "id": course.id,
        "name": course.course_name,
        "category": course.category,
        "duration": course.duration,
        "price": course.price,
        "status": course.status
    }
