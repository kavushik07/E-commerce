from decimal import Decimal

from pydantic import BaseModel, Field

from app.schemas.common import ORMBase


class PaymentCreateRequest(BaseModel):
    order_id: int
    provider: str = Field(default="mock-gateway", max_length=50)


class PaymentResponse(ORMBase):
    id: int
    order_id: int
    provider: str
    status: str
    amount: Decimal
    transaction_ref: str | None
