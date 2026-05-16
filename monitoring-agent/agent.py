import psutil
import requests
import time

BACKEND_URL = "http://backend:8000/metrics"

while True:

    data = {
        "cpu": psutil.cpu_percent(),
        "memory": psutil.virtual_memory().percent,
        "disk": psutil.disk_usage('/').percent
    }

    try:
        response = requests.post(BACKEND_URL, json=data)

        print("Sent:", data)

    except Exception as e:
        print("Error:", e)

    time.sleep(5)
