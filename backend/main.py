from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI()

metrics = {}

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def home():
    return {"message": "Backend Running"}

@app.post("/metrics")
def receive_metrics(data: dict):
    global metrics
    metrics = data
    return {"status": "received"}

@app.get("/metrics")
def get_metrics():
    return metrics
