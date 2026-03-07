from decimal import Decimal

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.api.deps import db_session, get_current_user
from app.models.entities import Cart, CartItem, Order, OrderItem, User
from app.schemas.common import MessageResponse
from app.schemas.order import OrderCreateRequest, OrderResponse

router = APIRouter(prefix="/orders", tags=["Orders"])


def _order_response(order: Order) -> OrderResponse:
    return OrderResponse.model_validate(order)


@router.post("", response_model=OrderResponse, status_code=status.HTTP_201_CREATED)
def create_order(
    payload: OrderCreateRequest,
    db: Session = Depends(db_session),
    current_user: User = Depends(get_current_user),
):
    _ = payload
    cart = db.query(Cart).filter(Cart.user_id == current_user.id).first()
    if not cart:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Cart is empty")

    cart_items = db.query(CartItem).filter(CartItem.cart_id == cart.id).all()
    if not cart_items:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Cart is empty")

    total = sum((item.unit_price * item.quantity for item in cart_items), Decimal("0.00"))
    order = Order(user_id=current_user.id, status="placed", total_amount=total)
    db.add(order)
    db.flush()

    for item in cart_items:
        db.add(
            OrderItem(
                order_id=order.id,
                product_id=item.product_id,
                quantity=item.quantity,
                unit_price=item.unit_price,
            )
        )

    db.query(CartItem).filter(CartItem.cart_id == cart.id).delete()
    db.commit()
    db.refresh(order)
    return _order_response(order)


@router.get("", response_model=list[OrderResponse])
def list_orders(db: Session = Depends(db_session), current_user: User = Depends(get_current_user)):
    orders = (
        db.query(Order)
        .filter(Order.user_id == current_user.id)
        .order_by(Order.created_at.desc())
        .all()
    )
    return [_order_response(order) for order in orders]


@router.get("/{orderId}", response_model=OrderResponse)
def get_order(orderId: int, db: Session = Depends(db_session), current_user: User = Depends(get_current_user)):
    order = db.query(Order).filter(Order.id == orderId, Order.user_id == current_user.id).first()
    if not order:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Order not found")

    return _order_response(order)


@router.post("/{orderId}/cancel", response_model=MessageResponse)
def cancel_order(
    orderId: int,
    db: Session = Depends(db_session),
    current_user: User = Depends(get_current_user),
):
    order = db.query(Order).filter(Order.id == orderId, Order.user_id == current_user.id).first()
    if not order:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Order not found")

    if order.status in {"cancelled", "shipped", "delivered"}:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Order cannot be cancelled")

    order.status = "cancelled"
    db.add(order)
    db.commit()
    return MessageResponse(message="Order cancelled")
