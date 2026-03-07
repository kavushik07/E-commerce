from pydantic import BaseModel

from app.schemas.common import ORMBase


class WishlistAddRequest(BaseModel):
    product_id: int


class WishlistItemResponse(ORMBase):
    id: int
    product_id: int
