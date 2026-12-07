
from pydantic import BaseModel, ConfigDict


# =================================
# STUDENT
# =================================

class StudentCreate(BaseModel):
    name: str
    email: str
    age: int


class StudentResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    email: str
    age: int


# =================================
# COURSE
# =================================

class CourseCreate(BaseModel):
    name: str
    category: str
    duration: str
    price: int
    status: str


class CourseUpdate(BaseModel):
    name: str
    category: str
    duration: str
    price: int
    status: str


class CourseResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    category: str
    duration: str
    price: int
    status: str


# =================================
# CATEGORY
# =================================

class CategoryCreate(BaseModel):
    category_name: str


class CategoryResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    category_name: str


# =================================
# PROGRESS
# =================================

class ProgressCreate(BaseModel):
    student_id: int
    course_id: int
    completion_percentage: int


class ProgressResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    student_id: int
    course_id: int
    completion_percentage: int


# =================================
# ENROLLMENT
# =================================

class EnrollmentCreate(BaseModel):
    student_id: int
    course_id: int
    enrollment_status: str = "Active"


class EnrollmentResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    student_id: int
    student_name: str
    course_id: int
    course_name: str
    enrollment_status: str

# =================================
# LESSON PROGRESS
# =================================

class LessonProgressCreate(BaseModel):
    student_id: int
    course_id: int
    lesson_name: str
    status: str = "Not Started"


class LessonProgressResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    student_id: int
    course_id: int
    lesson_name: str
    status: str
