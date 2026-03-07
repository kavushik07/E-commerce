from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.api.deps import db_session, get_current_user
from app.models.entities import Product, User, WishlistItem
from app.schemas.common import MessageResponse
from app.schemas.wishlist import WishlistAddRequest, WishlistItemResponse

router = APIRouter(prefix="/wishlist", tags=["Wishlist"])


@router.post("", response_model=WishlistItemResponse, status_code=status.HTTP_201_CREATED)
def add_to_wishlist(
    payload: WishlistAddRequest,
    db: Session = Depends(db_session),
    current_user: User = Depends(get_current_user),
):
    product = db.query(Product).filter(Product.id == payload.product_id).first()
    if not product:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Product not found")

    existing = (
        db.query(WishlistItem)
        .filter(WishlistItem.user_id == current_user.id, WishlistItem.product_id == payload.product_id)
        .first()
    )
    if existing:
        return existing

    item = WishlistItem(user_id=current_user.id, product_id=payload.product_id)
    db.add(item)
    db.commit()
    db.refresh(item)
    return item


@router.get("", response_model=list[WishlistItemResponse])
def list_wishlist(db: Session = Depends(db_session), current_user: User = Depends(get_current_user)):
    return (
        db.query(WishlistItem)
        .filter(WishlistItem.user_id == current_user.id)
        .order_by(WishlistItem.created_at.desc())
        .all()
    )


@router.delete("/{productId}", response_model=MessageResponse)
def remove_from_wishlist(
    productId: int,
    db: Session = Depends(db_session),
    current_user: User = Depends(get_current_user),
):
    item = (
        db.query(WishlistItem)
        .filter(WishlistItem.user_id == current_user.id, WishlistItem.product_id == productId)
        .first()
    )
    if not item:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Wishlist item not found")

    db.delete(item)
    db.commit()
    return MessageResponse(message="Removed from wishlist")
