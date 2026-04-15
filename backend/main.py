import os
import time
from datetime import datetime, timezone

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from dotenv import load_dotenv

from db import requests_collection, metrics_collection
from ai_service import analyze_operations_text

load_dotenv()

app = FastAPI(
    title="Week 13 AI Ops API",
    version="1.0.0",
    description="A small AI-enhanced FastAPI service deployed on Render with MongoDB Atlas."
)

allowed_origin = os.getenv("ALLOWED_ORIGIN", "http://localhost:5173")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[allowed_origin],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


class AnalyzeRequest(BaseModel):
    text: str = Field(..., min_length=10, max_length=3000)


class AnalyzeResponse(BaseModel):
    id: str
    summary: str
    latency_ms: float
    created_at: str


@app.get("/")
async def root():
    return {
        "message": "Week 13 AI Ops API is running."
    }


@app.get("/health")
async def health():
    try:
        await requests_collection.database.command("ping")
        return {
            "status": "ok",
            "database": "connected",
            "timestamp": datetime.now(timezone.utc).isoformat()
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Health check failed: {str(e)}")


@app.get("/metrics")
async def metrics():
    total_requests = await requests_collection.count_documents({})
    total_metrics = await metrics_collection.count_documents({})
    latest_metric = await metrics_collection.find_one(sort=[("created_at", -1)])

    return {
        "total_ai_requests": total_requests,
        "total_metric_records": total_metrics,
        "latest_latency_ms": latest_metric["latency_ms"] if latest_metric else None
    }


@app.post("/analyze", response_model=AnalyzeResponse)
async def analyze_text(payload: AnalyzeRequest):
    try:
        start_time = time.perf_counter()

        ai_output = analyze_operations_text(payload.text)

        end_time = time.perf_counter()
        latency_ms = round((end_time - start_time) * 1000, 2)
        created_at = datetime.now(timezone.utc).isoformat()

        request_doc = {
            "text": payload.text,
            "summary": ai_output,
            "latency_ms": latency_ms,
            "created_at": created_at
        }

        insert_result = await requests_collection.insert_one(request_doc)

        await metrics_collection.insert_one({
            "latency_ms": latency_ms,
            "created_at": created_at
        })

        print(f"[INFO] Request stored with ID: {insert_result.inserted_id}")
        print(f"[INFO] Latency: {latency_ms} ms")

        return AnalyzeResponse(
            id=str(insert_result.inserted_id),
            summary=ai_output,
            latency_ms=latency_ms,
            created_at=created_at
        )

    except Exception as e:
        print(f"[ERROR] Analyze endpoint failed: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Analyze failed: {str(e)}")
