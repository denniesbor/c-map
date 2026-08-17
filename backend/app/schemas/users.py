"""
Role: User schemas.
Description: Profile shape returned by /gis/users/me/, matching the
legacy UserSerializer field list.
Author: Bor
"""

from pydantic import BaseModel


class UserResponse(BaseModel):
    id: int
    username: str
    email: str
    first_name: str
    last_name: str
