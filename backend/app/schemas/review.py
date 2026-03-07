from datetime import datetime

from pydantic import BaseModel, Field

from app.schemas.common import ORMBase


class ReviewCreateRequest(BaseModel):
    rating: int = Field(ge=1, le=5)
    comment: str | None = Field(default=None, max_length=1000)


class ReviewResponse(ORMBase):
    id: int
    user_id: int
    product_id: int
    rating: int
    comment: str | None
    created_at: datetime
