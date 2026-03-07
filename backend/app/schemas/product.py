from decimal import Decimal

from pydantic import BaseModel

from app.schemas.common import ORMBase


class ProductResponse(ORMBase):
    id: int
    name: str
    description: str
    price: Decimal
    stock: int
    category_id: int
    image_url: str | None


class CategoryResponse(ORMBase):
    id: int
    name: str
    description: str | None
    image_url: str | None


class ProductSearchResponse(BaseModel):
    query: str
    results: list[ProductResponse]
