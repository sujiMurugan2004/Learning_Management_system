from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.schemas import CategoryCreate
from app.database import get_db
from app.models import Category

router = APIRouter()

@router.post("/categories")
def create_category(category: CategoryCreate, db: Session = Depends(get_db)):
    new_category = Category(
        category_name=category.category_name
    )

    db.add(new_category)
    db.commit()
    db.refresh(new_category)

    return new_category
@router.get("/categories")
def get_categories(db: Session = Depends(get_db)):
    categories = db.query(Category).all()
    return categories
@router.put("/categories/{category_id}")
def update_category(category_id: int, category: CategoryCreate, db: Session = Depends(get_db)):

    existing_category = db.query(Category).filter(Category.id == category_id).first()

    if not existing_category:
        raise HTTPException(status_code=404, detail="Category not found")

    existing_category.category_name = category.category_name

    db.commit()
    db.refresh(existing_category)

    return existing_category
@router.delete("/categories/{category_id}")
def delete_category(category_id: int, db: Session = Depends(get_db)):

    category = db.query(Category).filter(Category.id == category_id).first()

    if not category:
        raise HTTPException(status_code=404, detail="Category not found")

    db.delete(category)
    db.commit()

    return {"message": "Category deleted successfully"}