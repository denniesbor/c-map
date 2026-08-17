"""
Role: Authentication routes.
Description: /api/token/ verifies credentials and returns a SimpleJWT
style access and refresh pair. /api/token/refresh/ exchanges a valid
refresh token for a new access token. Failure details match the legacy
strings the frontend may display.
Author: Bor
"""

from datetime import timedelta

from fastapi import APIRouter, Depends, HTTPException, Request
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.api.deps import get_db
from app.core.logger import get_logger
from app.core.security import (
    ACCESS_TOKEN_TYPE,
    REFRESH_TOKEN_TYPE,
    TokenError,
    create_token,
    decode_token,
    verify_password,
)
from app.db.models import User
from app.schemas.auth import (
    AccessResponse,
    LoginRequest,
    RefreshRequest,
    TokenPairResponse,
)

LOGIN_FAILED_DETAIL = "No active account found with the given credentials"

log = get_logger(__name__)
router = APIRouter()


@router.post("/api/token/", response_model=TokenPairResponse)
def obtain_token_pair(
    body: LoginRequest, request: Request, db: Session = Depends(get_db)
) -> TokenPairResponse:
    settings = request.app.state.settings
    user = db.scalar(select(User).where(User.username == body.username))
    if user is None or not user.is_active or not verify_password(
        body.password, user.password
    ):
        raise HTTPException(status_code=401, detail=LOGIN_FAILED_DETAIL)
    log.info("login succeeded for user %s", user.username)
    return TokenPairResponse(
        access=create_token(
            user.id,
            ACCESS_TOKEN_TYPE,
            timedelta(seconds=settings.access_token_lifetime_seconds),
            settings.secret_key,
        ),
        refresh=create_token(
            user.id,
            REFRESH_TOKEN_TYPE,
            timedelta(seconds=settings.refresh_token_lifetime_seconds),
            settings.secret_key,
        ),
    )


@router.post("/api/token/refresh/", response_model=AccessResponse)
def refresh_access_token(body: RefreshRequest, request: Request) -> AccessResponse:
    settings = request.app.state.settings
    try:
        claims = decode_token(body.refresh, REFRESH_TOKEN_TYPE, settings.secret_key)
    except TokenError as error:
        raise HTTPException(status_code=401, detail=str(error)) from error
    return AccessResponse(
        access=create_token(
            claims["user_id"],
            ACCESS_TOKEN_TYPE,
            timedelta(seconds=settings.access_token_lifetime_seconds),
            settings.secret_key,
        )
    )
