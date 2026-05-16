from fastapi import APIRouter, Depends, HTTPException, BackgroundTasks
from sqlalchemy.orm import Session
from typing import List

import models, schemas, database
from routers.ws import broadcast_metric

router = APIRouter(prefix="/metrics", tags=["metrics"])

@router.post("/", response_model=schemas.MetricResponse)
def receive_metrics(metric: schemas.MetricCreate, background_tasks: BackgroundTasks, db: Session = Depends(database.get_db)):
    """
    Receives metrics from the monitoring agent.
    """
    db_metric = models.Metric(**metric.dict())
    db.add(db_metric)
    db.commit()
    db.refresh(db_metric)
    
    # Broadcast the new metric to all connected WebSocket clients
    metric_data = schemas.MetricResponse.from_orm(db_metric).dict()
    # Serialize datetime to string for JSON serialization
    metric_data['timestamp'] = metric_data['timestamp'].isoformat()
    background_tasks.add_task(broadcast_metric, metric_data)
    
    return db_metric

@router.get("/", response_model=List[schemas.MetricResponse])
def get_metrics(limit: int = 100, db: Session = Depends(database.get_db)):
    """
    Retrieves historical metrics.
    """
    metrics = db.query(models.Metric).order_by(models.Metric.timestamp.desc()).limit(limit).all()
    # Reverse to return chronologically to the frontend
    return metrics[::-1]
