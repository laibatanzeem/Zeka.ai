"""Authentication & RBAC (PRD §10): bcrypt passwords, JWT sessions, role checks."""
import os
from datetime import datetime, timedelta, timezone

import jwt
from fastapi import Depends, HTTPException
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from passlib.context import CryptContext
from sqlalchemy.orm import Session

import models
from database import get_db

SECRET = os.getenv("JWT_SECRET", "dev-only-change-me-in-production")
ALGORITHM = "HS256"
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
bearer = HTTPBearer(auto_error=False)


def hash_password(password: str) -> str:
    return pwd_context.hash(password)


def verify_password(password: str, hashed: str) -> bool:
    try:
        return pwd_context.verify(password, hashed)
    except Exception:
        return False


def create_token(user_id: str, role: str) -> str:
    payload = {"sub": user_id, "role": role,
               "exp": datetime.now(timezone.utc) + timedelta(days=7)}
    return jwt.encode(payload, SECRET, algorithm=ALGORITHM)


def verify_google_token(id_token_str: str, client_id: str) -> dict:
    """Verify a Google ID token's signature, issuer and audience. Raises on any failure.
    The audience must equal our GOOGLE_CLIENT_ID so a token minted for another app is rejected."""
    from google.auth.transport import requests as google_requests
    from google.oauth2 import id_token as google_id_token

    return google_id_token.verify_oauth2_token(id_token_str, google_requests.Request(), client_id)


def get_current_user(creds: HTTPAuthorizationCredentials = Depends(bearer),
                     db: Session = Depends(get_db)) -> models.User:
    if creds is None:
        raise HTTPException(401, "Authentication required.")
    try:
        payload = jwt.decode(creds.credentials, SECRET, algorithms=[ALGORITHM])
    except jwt.PyJWTError:
        raise HTTPException(401, "Invalid or expired token.")
    user = db.query(models.User).filter(models.User.id == payload.get("sub")).first()
    if not user or not user.active:
        raise HTTPException(401, "Account not found or deactivated.")
    return user
