"""
Role: Request dependencies.
Description: Yields one database session per request and resolves the
authenticated user from the bearer token. Error details for missing
credentials match the strings the legacy DRF stack returned.
Author: Bor
"""

from collections.abc import Iterator

from fastapi import Depends, HTTPException, Request
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.orm import Session

from app.core.security import ACCESS_TOKEN_TYPE, TokenError, decode_token
from app.db.models import User

MISSING_CREDENTIALS_DETAIL = "Authentication credentials were not provided."

_bearer = HTTPBearer(auto_error=False)


def get_db(request: Request) -> Iterator[Session]:
    session: Session = request.app.state.session_factory()
    try:
        yield session
    finally:
        session.close()


def get_current_user(
    request: Request,
    credentials: HTTPAuthorizationCredentials | None = Depends(_bearer),
    db: Session = Depends(get_db),
) -> User:
    if credentials is None:
        raise HTTPException(status_code=401, detail=MISSING_CREDENTIALS_DETAIL)
    settings = request.app.state.settings
    try:
        claims = decode_token(
            credentials.credentials, ACCESS_TOKEN_TYPE, settings.secret_key
        )
    except TokenError as error:
        raise HTTPException(status_code=401, detail=str(error)) from error
    user_id = claims.get("user_id")
    user = db.get(User, user_id) if user_id is not None else None
    if user is None or not user.is_active:
        raise HTTPException(status_code=401, detail="User not found or inactive")
    return user
