import psutil
import requests
import time
import os

BACKEND_URL = os.getenv("BACKEND_URL", "http://localhost:8000")

while True:
    data = {
        "cpu": psutil.cpu_percent(),
        "memory": psutil.virtual_memory().percent,
        "disk": psutil.disk_usage('/').percent,
        "network_sent": 0.0, # Placeholder for Phase 2 expanded metrics
        "network_recv": 0.0,
        "running_processes": len(psutil.pids())
    }

    try:
        # Note the trailing slash in /metrics/ to avoid 307 Temporary Redirects
        response = requests.post(f"{BACKEND_URL}/metrics/", json=data, timeout=5)
        
        if response.status_code == 200:
            print("Sent:", data, flush=True)
        else:
            print(f"Failed to send metrics: {response.status_code} - {response.text}", flush=True)

    except Exception as e:
        print("Error connecting to backend:", e, flush=True)

    time.sleep(5)
