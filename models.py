
from sqlalchemy import Column, Integer, String, ForeignKey
from app.database import Base


# STUDENT
class Student(Base):
    __tablename__ = "students"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100))
    email = Column(String(100), unique=True)
    age = Column(Integer)


# COURSE
class Course(Base):
    __tablename__ = "courses"

    id = Column(Integer, primary_key=True, index=True)
    course_name = Column(String(100), unique=True)
    description = Column(String(255))
    category = Column(String(100), default="Other")
    duration = Column(String(50))
    price = Column(Integer, default=0)
    status = Column(String(50), default="Active")


# CATEGORY
class Category(Base):
    __tablename__ = "categories"

    id = Column(Integer, primary_key=True, index=True)
    category_name = Column(String(100), unique=True)


# PROGRESS
class Progress(Base):
    __tablename__ = "progress"

    id = Column(Integer, primary_key=True, index=True)
    student_id = Column(Integer, ForeignKey("students.id"))
    course_id = Column(Integer, ForeignKey("courses.id"))
    completion_percentage = Column(Integer, default=0)



# ENROLLMENT
class Enrollment(Base):
    __tablename__ = "enrollments"

    id = Column(Integer, primary_key=True, index=True)

    student_id = Column(Integer, ForeignKey("students.id"))
    student_name = Column(String(100))

    course_id = Column(Integer, ForeignKey("courses.id"))
    course_name = Column(String(100))

    enrollment_status = Column(String(50), default="Active")
# LESSON PROGRESS
class LessonProgress(Base):
    __tablename__ = "lesson_progress"

    id = Column(Integer, primary_key=True, index=True)
    student_id = Column(Integer, ForeignKey("students.id"))
    course_id = Column(Integer, ForeignKey("courses.id"))
    lesson_name = Column(String(100))
    status = Column(String(50), default="Not Started")
