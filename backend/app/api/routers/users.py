from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.api.deps import db_session, get_current_user
from app.models.entities import Address, User
from app.schemas.address import AddressCreateRequest, AddressResponse, AddressUpdateRequest
from app.schemas.common import MessageResponse
from app.schemas.user import UserMeResponse, UserUpdateRequest

router = APIRouter(prefix="/users", tags=["Users"])


@router.get("/me", response_model=UserMeResponse)
def get_me(current_user: User = Depends(get_current_user)):
    return current_user


@router.put("/me", response_model=UserMeResponse)
def update_me(
    payload: UserUpdateRequest,
    db: Session = Depends(db_session),
    current_user: User = Depends(get_current_user),
):
    if payload.full_name is not None:
        current_user.full_name = payload.full_name
    if payload.phone is not None:
        current_user.phone = payload.phone

    db.add(current_user)
    db.commit()
    db.refresh(current_user)
    return current_user


@router.post("/addresses", response_model=AddressResponse, status_code=status.HTTP_201_CREATED)
def create_address(
    payload: AddressCreateRequest,
    db: Session = Depends(db_session),
    current_user: User = Depends(get_current_user),
):
    if payload.is_default:
        db.query(Address).filter(Address.user_id == current_user.id).update({Address.is_default: False})

    address = Address(user_id=current_user.id, **payload.model_dump())
    db.add(address)
    db.commit()
    db.refresh(address)
    return address


@router.get("/addresses", response_model=list[AddressResponse])
def list_addresses(db: Session = Depends(db_session), current_user: User = Depends(get_current_user)):
    return db.query(Address).filter(Address.user_id == current_user.id).order_by(Address.id.desc()).all()


@router.put("/addresses/{addressId}", response_model=AddressResponse)
def update_address(
    addressId: int,
    payload: AddressUpdateRequest,
    db: Session = Depends(db_session),
    current_user: User = Depends(get_current_user),
):
    address = (
        db.query(Address)
        .filter(Address.id == addressId, Address.user_id == current_user.id)
        .first()
    )
    if not address:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Address not found")

    updates = payload.model_dump(exclude_unset=True)
    if updates.get("is_default") is True:
        db.query(Address).filter(Address.user_id == current_user.id).update({Address.is_default: False})

    for key, value in updates.items():
        setattr(address, key, value)

    db.add(address)
    db.commit()
    db.refresh(address)
    return address


@router.delete("/addresses/{addressId}", response_model=MessageResponse)
def delete_address(
    addressId: int,
    db: Session = Depends(db_session),
    current_user: User = Depends(get_current_user),
):
    address = (
        db.query(Address)
        .filter(Address.id == addressId, Address.user_id == current_user.id)
        .first()
    )
    if not address:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Address not found")

    db.delete(address)
    db.commit()
    return MessageResponse(message="Address deleted")
