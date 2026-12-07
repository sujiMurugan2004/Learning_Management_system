from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Progress
from app.schemas import ProgressCreate
from app.models import LessonProgress
from app.schemas import LessonProgressCreate

router = APIRouter()

@router.post("/progress")
def create_progress(progress: ProgressCreate, db: Session = Depends(get_db)):

    new_progress = Progress(
        student_id=progress.student_id,
        course_id=progress.course_id,
        completion_percentage=progress.completion_percentage
    )

    db.add(new_progress)
    db.commit()
    db.refresh(new_progress)

    return new_progress
@router.get("/progress")
def get_progress(db: Session = Depends(get_db)):
    progress = db.query(Progress).all()
    return progress
@router.put("/progress/{progress_id}")
def update_progress(progress_id: int, progress: ProgressCreate, db: Session = Depends(get_db)):

    existing_progress = db.query(Progress).filter(Progress.id == progress_id).first()

    if not existing_progress:
        raise HTTPException(status_code=404, detail="Progress not found")

    existing_progress.student_id = progress.student_id
    existing_progress.course_id = progress.course_id
    existing_progress.completion_percentage = progress.completion_percentage

    db.commit()
    db.refresh(existing_progress)

    return existing_progress
@router.post("/lesson-progress")
def create_lesson_progress(
    progress: LessonProgressCreate,
    db: Session = Depends(get_db)
):
    new_progress = LessonProgress(
        student_id=progress.student_id,
        course_id=progress.course_id,
        lesson_name=progress.lesson_name,
        status=progress.status
    )

    db.add(new_progress)
    db.commit()
    db.refresh(new_progress)

    return new_progress