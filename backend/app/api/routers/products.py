from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import or_
from sqlalchemy.orm import Session

from app.api.deps import db_session, get_current_user
from app.models.entities import Category, Product, Review, User
from app.schemas.product import ProductResponse, ProductSearchResponse
from app.schemas.review import ReviewCreateRequest, ReviewResponse

router = APIRouter(prefix="/products", tags=["Products"])


@router.get("", response_model=list[ProductResponse])
def list_products(
    category: str | None = None,
    min_price: float | None = Query(default=None, alias="minPrice"),
    max_price: float | None = Query(default=None, alias="maxPrice"),
    db: Session = Depends(db_session),
):
    query = db.query(Product)

    if category:
        query = query.join(Category)
        if category.isdigit():
            query = query.filter(or_(Category.name.ilike(f"%{category}%"), Category.id == int(category)))
        else:
            query = query.filter(Category.name.ilike(f"%{category}%"))

    if min_price is not None:
        query = query.filter(Product.price >= min_price)

    if max_price is not None:
        query = query.filter(Product.price <= max_price)

    return query.order_by(Product.created_at.desc()).all()


@router.get("/search", response_model=ProductSearchResponse)
def search_products(q: str = Query(..., min_length=1), db: Session = Depends(db_session)):
    results = (
        db.query(Product)
        .filter(
            or_(
                Product.name.ilike(f"%{q}%"),
                Product.description.ilike(f"%{q}%"),
            )
        )
        .order_by(Product.created_at.desc())
        .all()
    )
    return ProductSearchResponse(query=q, results=results)


@router.get("/{productId}", response_model=ProductResponse)
def get_product(productId: int, db: Session = Depends(db_session)):
    product = db.query(Product).filter(Product.id == productId).first()
    if not product:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Product not found")
    return product


@router.post("/{productId}/reviews", response_model=ReviewResponse, status_code=status.HTTP_201_CREATED)
def create_review(
    productId: int,
    payload: ReviewCreateRequest,
    db: Session = Depends(db_session),
    current_user: User = Depends(get_current_user),
):
    product = db.query(Product).filter(Product.id == productId).first()
    if not product:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Product not found")

    review = Review(
        user_id=current_user.id,
        product_id=productId,
        rating=payload.rating,
        comment=payload.comment,
    )
    db.add(review)
    db.commit()
    db.refresh(review)
    return review


@router.get("/{productId}/reviews", response_model=list[ReviewResponse])
def list_reviews(productId: int, db: Session = Depends(db_session)):
    product = db.query(Product).filter(Product.id == productId).first()
    if not product:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Product not found")

    return (
        db.query(Review)
        .filter(Review.product_id == productId)
        .order_by(Review.created_at.desc())
        .all()
    )
