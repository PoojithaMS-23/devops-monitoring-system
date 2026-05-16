import logging
from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.exc import SQLAlchemyError

import models
import database
from routers import metrics, ws

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s - %(name)s - %(levelname)s - %(message)s"
)
logger = logging.getLogger(__name__)

# Create database tables
try:
    models.Base.metadata.create_all(bind=database.engine)
    logger.info("Database tables created successfully.")
except SQLAlchemyError as e:
    logger.error(f"Failed to connect to the database. Make sure PostgreSQL is running. Error: {e}")

app = FastAPI(title="Distributed DevOps Monitoring Platform API")

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Exception Handler for Database Errors
@app.exception_handler(SQLAlchemyError)
async def sqlalchemy_exception_handler(request: Request, exc: SQLAlchemyError):
    logger.error(f"Database error: {exc}")
    return JSONResponse(
        status_code=500,
        content={"message": "Internal Server Error related to the database."},
    )

# Include Routers
app.include_router(metrics.router)
app.include_router(ws.router)

@app.get("/")
def root():
    return {"message": "Welcome to the DevOps Monitoring Platform API"}
