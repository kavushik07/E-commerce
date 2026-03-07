from pydantic import BaseModel, Field

from app.schemas.common import ORMBase


class AddressCreateRequest(BaseModel):
    label: str = Field(default="Home", max_length=60)
    line1: str = Field(min_length=3, max_length=180)
    line2: str | None = Field(default=None, max_length=180)
    city: str = Field(min_length=2, max_length=80)
    state: str = Field(min_length=2, max_length=80)
    postal_code: str = Field(min_length=3, max_length=20)
    country: str = Field(default="USA", max_length=80)
    is_default: bool = False


class AddressUpdateRequest(BaseModel):
    label: str | None = Field(default=None, max_length=60)
    line1: str | None = Field(default=None, min_length=3, max_length=180)
    line2: str | None = Field(default=None, max_length=180)
    city: str | None = Field(default=None, min_length=2, max_length=80)
    state: str | None = Field(default=None, min_length=2, max_length=80)
    postal_code: str | None = Field(default=None, min_length=3, max_length=20)
    country: str | None = Field(default=None, max_length=80)
    is_default: bool | None = None


class AddressResponse(ORMBase):
    id: int
    label: str
    line1: str
    line2: str | None
    city: str
    state: str
    postal_code: str
    country: str
    is_default: bool
