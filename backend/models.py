from sqlalchemy import Column, Integer, String, Float, DateTime, Boolean
from database import Base
import datetime

class User(Base):
    """
    User model for authentication.
    """
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    username = Column(String, unique=True, index=True, nullable=False)
    hashed_password = Column(String, nullable=False)
    is_active = Column(Boolean, default=True)

class Metric(Base):
    """
    Metric model to store system metrics history.
    """
    __tablename__ = "metrics"

    id = Column(Integer, primary_key=True, index=True)
    timestamp = Column(DateTime, default=datetime.datetime.utcnow, index=True)
    cpu = Column(Float, nullable=False)
    memory = Column(Float, nullable=False)
    disk = Column(Float, nullable=False)
    network_sent = Column(Float, default=0.0)
    network_recv = Column(Float, default=0.0)
    running_processes = Column(Integer, default=0)

class Alert(Base):
    """
    Alert model to store historical alerts triggered by the system.
    """
    __tablename__ = "alerts"

    id = Column(Integer, primary_key=True, index=True)
    timestamp = Column(DateTime, default=datetime.datetime.utcnow, index=True)
    message = Column(String, nullable=False)
    severity = Column(String, default="warning") # e.g., warning, critical
