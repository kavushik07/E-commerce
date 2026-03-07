from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.api.deps import db_session
from app.models.entities import Category, Product
from app.schemas.product import CategoryResponse, ProductResponse

router = APIRouter(prefix="/categories", tags=["Categories"])


@router.get("", response_model=list[CategoryResponse])
def list_categories(db: Session = Depends(db_session)):
    return db.query(Category).order_by(Category.name.asc()).all()


@router.get("/{categoryId}/products", response_model=list[ProductResponse])
def list_category_products(categoryId: int, db: Session = Depends(db_session)):
    category = db.query(Category).filter(Category.id == categoryId).first()
    if not category:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Category not found")

    return db.query(Product).filter(Product.category_id == categoryId).all()
