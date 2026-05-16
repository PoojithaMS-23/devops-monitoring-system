from pydantic import BaseModel, Field
from datetime import datetime
from typing import Optional

# --- User Schemas ---

class UserCreate(BaseModel):
    username: str = Field(..., min_length=3, max_length=50)
    # bcrypt limits passwords to 72 bytes. Max length 71 ensures we never hit the ValueError
    password: str = Field(..., min_length=4, max_length=71)

class UserResponse(BaseModel):
    id: int
    username: str
    is_active: bool

    class Config:
        from_attributes = True

# --- Token Schemas ---

class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    username: Optional[str] = None

# --- Metric Schemas ---

class MetricCreate(BaseModel):
    cpu: float
    memory: float
    disk: float
    network_sent: Optional[float] = 0.0
    network_recv: Optional[float] = 0.0
    running_processes: Optional[int] = 0

class MetricResponse(MetricCreate):
    id: int
    timestamp: datetime

    class Config:
        from_attributes = True

# --- Alert Schemas ---

class AlertResponse(BaseModel):
    id: int
    timestamp: datetime
    message: str
    severity: str

    class Config:
        from_attributes = True
