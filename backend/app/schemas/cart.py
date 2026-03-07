from decimal import Decimal

from pydantic import BaseModel, Field

from app.schemas.common import ORMBase


class CartItemRequest(BaseModel):
    product_id: int
    quantity: int = Field(default=1, ge=1)


class CartItemUpdateRequest(BaseModel):
    quantity: int = Field(ge=1)


class CartItemResponse(ORMBase):
    id: int
    product_id: int
    quantity: int
    unit_price: Decimal


class CartResponse(BaseModel):
    cart_id: int
    items: list[CartItemResponse]
    subtotal: Decimal
