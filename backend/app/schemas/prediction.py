"""
Pydantic schemas for API request / response validation.
"""

from __future__ import annotations

from typing import List, Optional
from pydantic import BaseModel, Field


# ─── Prediction schemas ──────────────────────────────────────────────────────

class TopPrediction(BaseModel):
    class_name: str
    confidence: float = Field(..., ge=0.0, le=1.0)


class PredictionResponse(BaseModel):
    success: bool
    predicted_class: str
    confidence: float = Field(..., ge=0.0, le=1.0)
    top_predictions: List[TopPrediction]
    model_name: str
    low_confidence_warning: bool = False
    is_valid_plant: bool = True
    image_category: Optional[str] = None  # "apple_leaf" | "apple_with_person" | "not_apple"
    message: Optional[str] = None


class BatchPredictionItem(BaseModel):
    filename: str
    prediction: Optional[PredictionResponse] = None
    error: Optional[str] = None


class BatchPredictionResponse(BaseModel):
    success: bool
    results: List[BatchPredictionItem]
    total: int
    processed: int


# ─── Health schema ────────────────────────────────────────────────────────────

class HealthResponse(BaseModel):
    status: str
    model_loaded: bool
    device: str
    model_name: str
    app_version: str


# ─── Classes schema ───────────────────────────────────────────────────────────

class ClassInfo(BaseModel):
    id: int
    name: str
    description: Optional[str] = None
    severity: Optional[str] = None
    pathogen: Optional[str] = None


class ClassesResponse(BaseModel):
    classes: List[ClassInfo]
    total: int


# ─── Model info schema ────────────────────────────────────────────────────────

class ModelInfoResponse(BaseModel):
    model_name: str
    model_loaded: bool
    device: str
    image_size: int
    num_classes: int
    class_labels: List[str]
    checkpoint_path: str
    mode: str  # "real" or "unavailable"


# ─── Disease info schema ──────────────────────────────────────────────────────

class DiseaseInfoResponse(BaseModel):
    name: str
    description: str
    symptoms: List[str]
    prevention: List[str]
    severity: str
    pathogen: str
    favorable_conditions: str
