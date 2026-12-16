from fastapi import APIRouter, HTTPException, Depends
from sqlalchemy.orm import Session
from pydantic import BaseModel, Field
from datetime import datetime, timedelta
from jose import jwt
import bcrypt

# PostgreSQL Database dependency aur User model import
from app.core.database import get_db
from app.models.user import UserModel

router = APIRouter(prefix="/auth", tags=["Authentication"])

# JWT Configuration
SECRET_KEY = "aetheris_super_secret_jwt_key_2026"
ALGORITHM = "HS256"

class UserRegisterSchema(BaseModel):
    username: str
    deviceAlias: str = Field(..., alias="device_alias") # Dono formats ko handle karega
    password: str
    role: str = "user"

    class Config:
        allow_population_by_field_name = True

class UserLoginSchema(BaseModel):
    username: str
    password: str

@router.post("/register")
def register_node(data: UserRegisterSchema, db: Session = Depends(get_db)):
    existing_user = db.query(UserModel).filter(UserModel.username.ilike(data.username)).first()
    if existing_user:
        raise HTTPException(status_code=400, detail="Node identity already exists!")
    
    pwd_bytes = data.password.encode('utf-8')
    salt = bcrypt.gensalt()
    hashed_password = bcrypt.hashpw(pwd_bytes, salt).decode('utf-8')
    
    selected_role = data.role.lower().strip() if data.role else "user"
    if selected_role not in ["admin", "user"]:
        selected_role = "user"
    
    new_user = UserModel(
        username=data.username,
        device_alias=data.deviceAlias, # Schema se value yahan aayegi
        password=hashed_password,
        role=selected_role
    )
    
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    
    return {"message": "Node registered successfully!", "role": new_user.role}

@router.post("/login")
def login_node(data: UserLoginSchema, db: Session = Depends(get_db)):
    user = db.query(UserModel).filter(UserModel.username.ilike(data.username)).first()
    if not user:
        raise HTTPException(status_code=404, detail="Node identity not found. Please register first!")
    
    is_valid_password = bcrypt.checkpw(
        data.password.encode('utf-8'), 
        user.password.encode('utf-8')
    )
    
    if not is_valid_password:
        raise HTTPException(status_code=400, detail="Invalid security passkey!")
    
    expire = datetime.utcnow() + timedelta(hours=24)
    token_data = {
        "sub": user.username,
        "alias": user.device_alias,
        "role": user.role,
        "exp": expire
    }
    token = jwt.encode(token_data, SECRET_KEY, algorithm=ALGORITHM)
    
    return {
        "token": token,
        "token_type": "bearer",
        "role": user.role,
        "alias": user.device_alias,
        "username": user.username,
        "message": "Authentication successful"
    }