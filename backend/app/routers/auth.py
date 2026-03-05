from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.responses import JSONResponse
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from sqlalchemy.orm import Session
from datetime import timedelta
from app.database.postgres import get_db
from app.database.schemas import User
from app.models.schemas import UserCreate, UserResponse, Token, TokenData
from app.utils.security import (
    verify_password,
    get_password_hash,
    create_access_token
)
from app.config import settings
import logging

logger = logging.getLogger(__name__)

# In-memory users for demo mode when Postgres is unavailable.
DEMO_USERS = {}


def _normalize_role_value(role):
    return role.value if hasattr(role, 'value') else str(role)


def _build_demo_user_payload(email: str, full_name: str, role: str, user_id: int = 0, created_at: str = None):
    from datetime import datetime
    return {
        "id": user_id,
        "email": email,
        "full_name": full_name,
        "role": role,
        "is_active": True,
        "created_at": created_at or datetime.utcnow().isoformat(),
    }


def get_user_by_email(db: Session, email: str):
    """Get user by email from database"""
    return db.query(User).filter(User.email == email).first()

router = APIRouter(prefix="/auth", tags=["authentication"])
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="token")

@router.post("/signup")
def signup(user_data: UserCreate, db: Session = Depends(get_db)):
    """Register new user"""
    role_value = _normalize_role_value(user_data.role)
    email_key = user_data.email.lower()

    # If running in demo mode (no DB), return a demo user response
    if db is None:
        if email_key in DEMO_USERS:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Email already registered"
            )

        content = _build_demo_user_payload(
            email=user_data.email,
            full_name=user_data.full_name,
            role=role_value,
        )
        DEMO_USERS[email_key] = {"password": user_data.password, "user": content}
        return JSONResponse(content=content, headers={"Access-Control-Allow-Origin": "http://127.0.0.1:3000"})

    # Try DB path but fall back to demo user on any DB errors
    try:
        existing_user = db.query(User).filter(User.email == user_data.email).first()
        if existing_user:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Email already registered"
            )

        # Create new user
        hashed_password = get_password_hash(user_data.password)
        user = User(
            email=user_data.email,
            hashed_password=hashed_password,
            full_name=user_data.full_name,
            role=user_data.role
        )

        db.add(user)
        db.commit()
        db.refresh(user)

        return user
    except Exception:
        # DB not available or other error — return a demo user response
        if email_key in DEMO_USERS:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Email already registered"
            )

        content = _build_demo_user_payload(
            email=user_data.email,
            full_name=user_data.full_name,
            role=role_value,
        )
        DEMO_USERS[email_key] = {"password": user_data.password, "user": content}
        return JSONResponse(content=content, headers={"Access-Control-Allow-Origin": "http://127.0.0.1:3000"})

@router.post("/login", response_model=Token)
def login(form_data: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)):
    """Login user and return JWT token"""
    email_key = form_data.username.lower()

    # If DB is available, try normal lookup
    user = None
    try:
        user = get_user_by_email(db, form_data.username)
    except Exception as e:
        logger.debug(f"DB login error (will attempt demo fallback): {e}")
        user = None

    if user:
        if not verify_password(form_data.password, user.hashed_password):
            raise HTTPException(status_code=400, detail="Incorrect username or password")
        
        if not user.is_active:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="User account is inactive"
            )
        
        # Create access token
        access_token_expires = timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
        access_token = create_access_token(
            data={"sub": user.email}, expires_delta=access_token_expires
        )
        role_value = _normalize_role_value(user.role)
        user_payload = _build_demo_user_payload(
            email=user.email,
            full_name=user.full_name,
            role=role_value,
            user_id=user.id,
            created_at=user.created_at.isoformat() if getattr(user, "created_at", None) else None,
        )
        return {"access_token": access_token, "token_type": "bearer", "user": user_payload}

    # Demo fallback for users created through /signup while DB is unavailable.
    demo_user_record = DEMO_USERS.get(email_key)
    if demo_user_record and demo_user_record.get("password") == form_data.password:
        access_token_expires = timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
        access_token = create_access_token(data={"sub": form_data.username}, expires_delta=access_token_expires)
        return {
            "access_token": access_token,
            "token_type": "bearer",
            "user": demo_user_record["user"],
        }

    # Demo fallback when DB is not reachable / user not found: accept local demo logins
    # This allows the frontend to operate in demo mode without Postgres.
    # Accept any username when password equals 'demo' (quick local/dev fallback).
    if form_data.password == "demo":
        demo_email = form_data.username
        access_token_expires = timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
        access_token = create_access_token(data={"sub": demo_email}, expires_delta=access_token_expires)
        if email_key not in DEMO_USERS:
            guessed_role = "parent" if "parent" in demo_email.lower() else "teacher"
            DEMO_USERS[email_key] = {
                "password": "demo",
                "user": _build_demo_user_payload(
                    email=demo_email,
                    full_name=f"Demo {guessed_role.title()}",
                    role=guessed_role,
                ),
            }
        return {
            "access_token": access_token,
            "token_type": "bearer",
            "user": DEMO_USERS[email_key]["user"],
        }

    raise HTTPException(status_code=400, detail="Incorrect username or password")

@router.get("/me", response_model=UserResponse)
async def get_current_user(token: str = Depends(oauth2_scheme), db: Session = Depends(get_db)):
    """Get current authenticated user"""
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    
    try:
        from jose import jwt, JWTError
        payload = jwt.decode(token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM])
        email: str = payload.get("sub")
        if email is None:
            raise credentials_exception
    except JWTError:
        raise credentials_exception
    
    user = None
    try:
        user = db.query(User).filter(User.email == email).first() if db is not None else None
    except Exception:
        user = None

    if user is not None:
        return user

    demo_user_record = DEMO_USERS.get(email.lower())
    if demo_user_record:
        return demo_user_record["user"]

    raise credentials_exception

@router.post("/refresh")
def refresh_token(token: str = Depends(oauth2_scheme), db: Session = Depends(get_db)):
    """Refresh JWT token"""
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    
    try:
        from jose import jwt, JWTError
        payload = jwt.decode(token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM])
        email: str = payload.get("sub")
        if email is None:
            raise credentials_exception
    except JWTError:
        raise credentials_exception
    
    user = db.query(User).filter(User.email == email).first()
    if not user or not user.is_active:
        raise credentials_exception
    
    access_token_expires = timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": user.email},
        expires_delta=access_token_expires
    )
    
    return {
        "access_token": access_token,
        "token_type": "bearer"
    }
