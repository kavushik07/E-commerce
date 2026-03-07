from decimal import Decimal

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.api.deps import db_session, get_current_user
from app.models.entities import Cart, CartItem, Product, User
from app.schemas.cart import CartItemRequest, CartItemResponse, CartItemUpdateRequest, CartResponse
from app.schemas.common import MessageResponse

router = APIRouter(prefix="/cart", tags=["Cart"])


def _get_or_create_cart(db: Session, user_id: int) -> Cart:
    cart = db.query(Cart).filter(Cart.user_id == user_id).first()
    if cart:
        return cart

    cart = Cart(user_id=user_id)
    db.add(cart)
    db.commit()
    db.refresh(cart)
    return cart


def _cart_to_response(cart: Cart) -> CartResponse:
    items = [
        CartItemResponse.model_validate(item)
        for item in cart.items
    ]
    subtotal = sum((item.unit_price * item.quantity for item in cart.items), Decimal("0.00"))
    return CartResponse(cart_id=cart.id, items=items, subtotal=subtotal)


@router.get("", response_model=CartResponse)
def get_cart(db: Session = Depends(db_session), current_user: User = Depends(get_current_user)):
    cart = _get_or_create_cart(db, current_user.id)
    return _cart_to_response(cart)


@router.post("/items", response_model=CartResponse, status_code=status.HTTP_201_CREATED)
def add_item(
    payload: CartItemRequest,
    db: Session = Depends(db_session),
    current_user: User = Depends(get_current_user),
):
    cart = _get_or_create_cart(db, current_user.id)
    product = db.query(Product).filter(Product.id == payload.product_id).first()
    if not product:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Product not found")

    item = (
        db.query(CartItem)
        .filter(CartItem.cart_id == cart.id, CartItem.product_id == payload.product_id)
        .first()
    )

    if item:
        item.quantity += payload.quantity
    else:
        item = CartItem(
            cart_id=cart.id,
            product_id=payload.product_id,
            quantity=payload.quantity,
            unit_price=product.price,
        )
        db.add(item)

    db.commit()
    db.refresh(cart)
    return _cart_to_response(cart)


@router.put("/items/{itemId}", response_model=CartResponse)
def update_item(
    itemId: int,
    payload: CartItemUpdateRequest,
    db: Session = Depends(db_session),
    current_user: User = Depends(get_current_user),
):
    cart = _get_or_create_cart(db, current_user.id)
    item = db.query(CartItem).filter(CartItem.id == itemId, CartItem.cart_id == cart.id).first()
    if not item:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Cart item not found")

    item.quantity = payload.quantity
    db.add(item)
    db.commit()
    db.refresh(cart)
    return _cart_to_response(cart)


@router.delete("/items/{itemId}", response_model=MessageResponse)
def remove_item(
    itemId: int,
    db: Session = Depends(db_session),
    current_user: User = Depends(get_current_user),
):
    cart = _get_or_create_cart(db, current_user.id)
    item = db.query(CartItem).filter(CartItem.id == itemId, CartItem.cart_id == cart.id).first()
    if not item:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Cart item not found")

    db.delete(item)
    db.commit()
    return MessageResponse(message="Item removed from cart")


@router.delete("/clear", response_model=MessageResponse)
def clear_cart(db: Session = Depends(db_session), current_user: User = Depends(get_current_user)):
    cart = _get_or_create_cart(db, current_user.id)
    db.query(CartItem).filter(CartItem.cart_id == cart.id).delete()
    db.commit()
    return MessageResponse(message="Cart cleared")
