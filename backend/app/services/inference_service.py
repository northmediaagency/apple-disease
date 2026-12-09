"""
Inference service — thin orchestration layer between the API routes
and the ViTPredictor.  Also loads the disease knowledge base and performs
smart image content validation.
"""

from __future__ import annotations

import json
import logging
import os
from typing import Dict, Optional

from PIL import Image

from app.models.predictor import ViTPredictor
from app.schemas.prediction import TopPrediction, PredictionResponse
from app.services.image_validator import validate_image_content, ImageCategory

logger = logging.getLogger(__name__)

_KNOWLEDGE_PATH = os.path.join(os.path.dirname(__file__), "..", "knowledge", "diseases.json")


def _load_knowledge() -> Dict:
    try:
        with open(_KNOWLEDGE_PATH, "r", encoding="utf-8") as f:
            return json.load(f)
    except Exception as exc:
        logger.warning("Could not load disease knowledge base: %s", exc)
        return {}


# Singleton-style knowledge cache (loaded once)
_DISEASE_KNOWLEDGE: Dict = _load_knowledge()


def run_inference(predictor: ViTPredictor, image: Image.Image) -> PredictionResponse:
    """
    Run model inference and build a structured PredictionResponse.
    Includes smart validation to reject non-apple images and detect
    humans holding apples.

    Raises:
        ModelUnavailableError — propagated upward to the route handler.
    """
    raw = predictor.predict(image)  # may raise ModelUnavailableError

    top_predictions = [
        TopPrediction(class_name=p["class_name"], confidence=p["confidence"])
        for p in raw["top_predictions"]
    ]

    # ── Smart content validation ──────────────────────────────────────────
    validation = validate_image_content(
        image=image,
        top_confidence=raw["confidence"],
    )

    # If the image is NOT an apple, return a special response
    if not validation.is_valid:
        return PredictionResponse(
            success=True,
            predicted_class="Not an Apple",
            confidence=0.0,
            top_predictions=top_predictions,
            model_name=predictor.model_name,
            low_confidence_warning=True,
            is_valid_plant=False,
            message=validation.message,
            image_category=validation.category.value,
        )

    # ── Build normal response with possible advisory messages ─────────────
    message: Optional[str] = validation.message

    if raw["low_confidence_warning"] and not message:
        message = (
            "The model's confidence is below 60%. "
            "The image may be outside the model's training domain or unclear. "
            "This result should not be treated as a definitive diagnosis."
        )

    return PredictionResponse(
        success=True,
        predicted_class=raw["predicted_class"],
        confidence=raw["confidence"],
        top_predictions=top_predictions,
        model_name=predictor.model_name,
        low_confidence_warning=raw["low_confidence_warning"],
        is_valid_plant=True,
        message=message,
        image_category=validation.category.value,
    )


def get_disease_info(class_name: str) -> Dict:
    """Return knowledge-base entry for a given class name, or an empty dict."""
    if class_name in _DISEASE_KNOWLEDGE:
        return _DISEASE_KNOWLEDGE[class_name]
    for key, value in _DISEASE_KNOWLEDGE.items():
        if key.lower() == class_name.lower():
            return value
    return {}


def get_all_classes_info() -> Dict:
    return _DISEASE_KNOWLEDGE
