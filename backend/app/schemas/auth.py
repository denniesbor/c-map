"""
Role: Authentication schemas.
Description: Bodies for the token obtain and token refresh routes. The
response shapes match SimpleJWT, which the frontend already consumes.
Author: Bor
"""

from pydantic import BaseModel


class LoginRequest(BaseModel):
    username: str
    password: str


class TokenPairResponse(BaseModel):
    access: str
    refresh: str


class RefreshRequest(BaseModel):
    refresh: str


class AccessResponse(BaseModel):
    access: str
