"""
Role: User routes.
Description: /gis/users/me/ returns the profile of the authenticated
user with the field list of the legacy UserSerializer.
Author: Bor
"""

from fastapi import APIRouter, Depends

from app.api.deps import get_current_user
from app.db.models import User
from app.schemas.users import UserResponse

router = APIRouter()


@router.get("/gis/users/me/", response_model=UserResponse)
def read_current_user(user: User = Depends(get_current_user)) -> UserResponse:
    return UserResponse(
        id=user.id,
        username=user.username,
        email=user.email,
        first_name=user.first_name,
        last_name=user.last_name,
    )
