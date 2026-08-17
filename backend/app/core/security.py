"""
Role: Password hashing and JWT primitives.
Description: Verifies and produces password hashes in Django's
pbkdf2_sha256 format so user records imported from the legacy database
keep working without a reset. Encodes and decodes access and refresh
tokens with claims shaped like SimpleJWT's, which the legacy API issued.
Author: Bor
"""

import base64
import hashlib
import hmac
import secrets
import uuid
from datetime import datetime, timedelta, timezone

import jwt

DJANGO_ALGORITHM = "pbkdf2_sha256"
DJANGO_ITERATIONS = 600_000
JWT_ALGORITHM = "HS256"

ACCESS_TOKEN_TYPE = "access"
REFRESH_TOKEN_TYPE = "refresh"


class TokenError(Exception):
    """Raised when a token is malformed, expired, or of the wrong type."""


def hash_password(password: str) -> str:
    salt = secrets.token_urlsafe(12)
    digest = hashlib.pbkdf2_hmac(
        "sha256", password.encode(), salt.encode(), DJANGO_ITERATIONS
    )
    encoded = base64.b64encode(digest).decode()
    return f"{DJANGO_ALGORITHM}${DJANGO_ITERATIONS}${salt}${encoded}"


def verify_password(password: str, encoded: str) -> bool:
    try:
        algorithm, iterations, salt, stored = encoded.split("$", 3)
    except ValueError:
        return False
    if algorithm != DJANGO_ALGORITHM:
        return False
    try:
        rounds = int(iterations)
    except ValueError:
        return False
    digest = hashlib.pbkdf2_hmac("sha256", password.encode(), salt.encode(), rounds)
    return hmac.compare_digest(base64.b64encode(digest).decode(), stored)


def create_token(
    user_id: int, token_type: str, lifetime: timedelta, secret_key: str
) -> str:
    now = datetime.now(timezone.utc)
    claims = {
        "token_type": token_type,
        "user_id": user_id,
        "iat": int(now.timestamp()),
        "exp": int((now + lifetime).timestamp()),
        "jti": uuid.uuid4().hex,
    }
    return jwt.encode(claims, secret_key, algorithm=JWT_ALGORITHM)


def decode_token(token: str, expected_type: str, secret_key: str) -> dict:
    try:
        claims = jwt.decode(token, secret_key, algorithms=[JWT_ALGORITHM])
    except jwt.InvalidTokenError as error:
        raise TokenError("Token is invalid or expired") from error
    if claims.get("token_type") != expected_type:
        raise TokenError("Token has wrong type")
    return claims
