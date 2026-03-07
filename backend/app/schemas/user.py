from pydantic import BaseModel, EmailStr, Field

from app.schemas.common import ORMBase


class UserMeResponse(ORMBase):
    id: int
    email: EmailStr
    full_name: str
    phone: str | None
    is_active: bool


class UserUpdateRequest(BaseModel):
    full_name: str | None = Field(default=None, min_length=2, max_length=120)
    phone: str | None = Field(default=None, max_length=30)
