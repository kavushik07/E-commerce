from datetime import datetime
from decimal import Decimal

from pydantic import BaseModel, Field

from app.schemas.common import ORMBase


class OrderCreateRequest(BaseModel):
    notes: str | None = None


class OrderItemResponse(ORMBase):
    id: int
    product_id: int
    quantity: int
    unit_price: Decimal


class OrderResponse(ORMBase):
    id: int
    user_id: int
    status: str
    total_amount: Decimal
    created_at: datetime
    items: list[OrderItemResponse] = Field(default_factory=list)
