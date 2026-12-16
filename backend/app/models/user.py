from sqlalchemy import Column, Integer, String
from app.core.database import Base

class UserModel(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    username = Column(String, unique=True, index=True, nullable=False)
    device_alias = Column(String, nullable=False)
    password = Column(String, nullable=False)
    role = Column(String, default="user") # 'user' ya 'admin'