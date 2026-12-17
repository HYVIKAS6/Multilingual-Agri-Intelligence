"""
FastAPI backend for KrishiLens AI — Multilingual Agricultural Intelligence Platform.
"""

from __future__ import annotations

import io
import os
import time
from collections import defaultdict, deque
from contextlib import asynccontextmanager
from typing import Literal

import joblib
import numpy as np
from fastapi import FastAPI, HTTPException, Query, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, StreamingResponse
from pydantic import BaseModel, Field

from backend.analytics import (
    ARTIFACTS_DIR,
    CLEANED_CSV,
    RAW_CSV,
    _filter_df,
    get_cleaned_df,
    get_dashboard_data,
    get_dataset_page,
    get_domains_data,
    get_evaluation_details,
    get_languages_analysis,
    get_models_comparison,
    get_statistics_and_preprocessing,
)
from backend.ml_pipeline import train_and_save_models

# Rate limiting state for /api/predict (30 requests per 60 seconds per IP)
RATE_LIMIT_MAX = int(os.getenv("PREDICT_RATE_LIMIT", "30"))
RATE_LIMIT_WINDOW = 60.0
_rate_buckets: dict[str, deque[float]] = defaultdict(deque)

# Loaded ML artifacts
_ml_state: dict[str, object] = {}


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Ensure trained Joblib artifacts exist (never retrains per prediction)
    train_and_save_models(force=False)
    _ml_state["vectorizer"] = joblib.load(ARTIFACTS_DIR / "vectorizer.joblib")
    _ml_state["LinearSVC"] = joblib.load(ARTIFACTS_DIR / "linear_svc.joblib")
    _ml_state["LogisticRegression"] = joblib.load(
        ARTIFACTS_DIR / "logistic_regression.joblib"
    )
    # Warm up analytics cache
    get_cleaned_df()
    yield
    _ml_state.clear()


app = FastAPI(
    title="KrishiLens AI API",
    description="Multilingual Agricultural Intelligence Platform (BhashaBench-Krishi)",
    version="1.0.0",
    lifespan=lifespan,
)

allowed_origins = os.getenv(
    "CORS_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173"
).split(",")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[o.strip() for o in allowed_origins if o.strip()],
    allow_credentials=True,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["*"],
)


class PredictRequest(BaseModel):
    question: str = Field(..., min_length=3, max_length=2000)
    model: Literal["LinearSVC", "LogisticRegression"] = "LinearSVC"


def _check_rate_limit(client_ip: str) -> None:
    now = time.time()
    bucket = _rate_buckets[client_ip]
    while bucket and now - bucket[0] > RATE_LIMIT_WINDOW:
        bucket.popleft()
    if len(bucket) >= RATE_LIMIT_MAX:
        raise HTTPException(
            status_code=429,
            detail="Rate limit exceeded for /api/predict. Please wait a minute.",
        )
    bucket.append(now)


@app.get("/api/health")
def health_check():
    return {"status": "ok", "models_loaded": list(_ml_state.keys())}


@app.get("/api/dashboard")
def api_dashboard(
    language: str | None = Query(default=None),
    subject_domain: str | None = Query(default=None),
    question_level: str | None = Query(default=None),
    question_type: str | None = Query(default=None),
):
    return get_dashboard_data(
        language=language,
        subject_domain=subject_domain,
        question_level=question_level,
        question_type=question_type,
    )


@app.get("/api/dataset")
def api_dataset(
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=20, ge=5, le=100),
    language: str | None = Query(default=None),
    subject_domain: str | None = Query(default=None),
    question_level: str | None = Query(default=None),
    question_type: str | None = Query(default=None),
    search: str | None = Query(default=None, max_length=200),
):
    return get_dataset_page(
        page=page,
        page_size=page_size,
        language=language,
        subject_domain=subject_domain,
        question_level=question_level,
        question_type=question_type,
        search=search,
    )


@app.get("/api/languages")
def api_languages():
    return get_languages_analysis()


@app.get("/api/domains")
def api_domains():
    return get_domains_data()


@app.get("/api/statistics")
def api_statistics():
    return get_statistics_and_preprocessing()


@app.get("/api/models")
def api_models():
    return get_models_comparison()


@app.get("/api/evaluation")
def api_evaluation():
    return get_evaluation_details()


@app.post("/api/predict")
def api_predict(payload: PredictRequest, request: Request):
    client_ip = request.client.host if request.client else "unknown"
    _check_rate_limit(client_ip)

    text = payload.question.strip()
    if not text:
        raise HTTPException(status_code=400, detail="Question text cannot be empty.")

    vectorizer = _ml_state.get("vectorizer")
    clf = _ml_state.get(payload.model)
    if vectorizer is None or clf is None:
        raise HTTPException(status_code=503, detail="ML models are not loaded.")

    t0 = time.perf_counter()
    X_vec = vectorizer.transform([text])
    predicted_domain = str(clf.predict(X_vec)[0])
    classes = [str(c) for c in clf.classes_]

    alternatives = []
    if payload.model == "LogisticRegression":
        probs = clf.predict_proba(X_vec)[0]
        top_idx = np.argsort(probs)[::-1][:5]
        score_type = "probability"
        score_note = "Model-estimated class probability (LogisticRegression)."
        for idx in top_idx:
            alternatives.append(
                {
                    "domain": classes[idx],
                    "score": round(float(probs[idx]) * 100, 2),
                    "unit": "%",
                }
            )
    else:
        scores = clf.decision_function(X_vec)[0]
        top_idx = np.argsort(scores)[::-1][:5]
        score_type = "decision_score"
        score_note = (
            "Uncalibrated SVM decision margin score (not a probability percentage)."
        )
        for idx in top_idx:
            alternatives.append(
                {
                    "domain": classes[idx],
                    "score": round(float(scores[idx]), 4),
                    "unit": "margin",
                }
            )

    exec_ms = round((time.perf_counter() - t0) * 1000, 2)
    return {
        "question": text,
        "model": payload.model,
        "predicted_domain": predicted_domain,
        "execution_time_ms": exec_ms,
        "score_type": score_type,
        "score_note": score_note,
        "alternatives": alternatives,
    }


@app.get("/api/export")
def api_export(
    dataset_type: Literal["filtered", "cleaned", "raw"] = Query(default="filtered"),
    language: str | None = Query(default=None),
    subject_domain: str | None = Query(default=None),
    question_level: str | None = Query(default=None),
    question_type: str | None = Query(default=None),
    search: str | None = Query(default=None, max_length=200),
):
    if dataset_type == "raw":
        return FileResponse(
            path=RAW_CSV,
            media_type="text/csv",
            filename="bhashabench_krishi_raw.csv",
        )
    if dataset_type == "cleaned":
        return FileResponse(
            path=CLEANED_CSV,
            media_type="text/csv",
            filename="bhashabench_krishi_cleaned.csv",
        )

    df = _filter_df(
        get_cleaned_df(),
        language=language,
        subject_domain=subject_domain,
        question_level=question_level,
        question_type=question_type,
        search=search,
    )
    export_cols = [
        "id",
        "question",
        "option_a",
        "option_b",
        "option_c",
        "option_d",
        "correct_answer",
        "language",
        "subject_domain",
        "question_type",
        "question_level",
    ]
    buf = io.StringIO()
    df[export_cols].to_csv(buf, index=False, encoding="utf-8-sig")
    buf.seek(0)
    return StreamingResponse(
        iter([buf.getvalue()]),
        media_type="text/csv",
        headers={
            "Content-Disposition": "attachment; filename=krishilens_filtered_dataset.csv"
        },
    )
