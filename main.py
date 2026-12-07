from fastapi import FastAPI
from app.database import engine, Base
from app import models
from app.students import router as student_router
from app.course import router as course_router
from app.categories import router as category_router
from app.progress import router as progress_router
from app.enrollment import router as enrollment_router
from fastapi.middleware.cors import CORSMiddleware



app = FastAPI()
Base.metadata.create_all(bind=engine)
app.include_router(course_router)
app.include_router(student_router)
app.include_router(category_router)
app.include_router(progress_router)
app.include_router(enrollment_router)




# Database connection

# POST API
