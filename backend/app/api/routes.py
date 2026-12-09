"""
FastAPI routes for the Apple Disease Detection API.
"""

from __future__ import annotations

import logging
from typing import List

from fastapi import APIRouter, Depends, File, HTTPException, Request, UploadFile

from app.core.config import get_settings, Settings
from app.models.predictor import ModelUnavailableError
from app.schemas.prediction import (
    BatchPredictionItem,
    BatchPredictionResponse,
    ClassesResponse,
    ClassInfo,
    DiseaseInfoResponse,
    HealthResponse,
    ModelInfoResponse,
    PredictionResponse,
)
from app.services.image_service import validate_image_file, read_and_validate_image
from app.services.inference_service import run_inference, get_all_classes_info, get_disease_info

logger = logging.getLogger(__name__)
router = APIRouter()


def get_predictor(request: Request):
    """Dependency: pulls the loaded predictor from app state."""
    return request.app.state.predictor


# ─── Health ──────────────────────────────────────────────────────────────────

@router.get("/health", response_model=HealthResponse, tags=["System"])
async def health(
    request: Request,
    settings: Settings = Depends(get_settings),
) -> HealthResponse:
    predictor = get_predictor(request)
    return HealthResponse(
        status="ok",
        model_loaded=predictor.is_loaded if predictor else False,
        device=predictor.device_name if predictor else "unknown",
        model_name=predictor.model_name if (predictor and predictor.is_loaded) else "Not loaded",
        app_version=settings.app_version,
    )


# ─── Classes ─────────────────────────────────────────────────────────────────

@router.get("/classes", response_model=ClassesResponse, tags=["Model"])
async def get_classes(request: Request) -> ClassesResponse:
    predictor = get_predictor(request)
    knowledge = get_all_classes_info()

    if predictor and predictor.is_loaded:
        labels = predictor.class_labels
    else:
        # Fall back to knowledge base keys
        labels = list(knowledge.keys())

    class_list: List[ClassInfo] = []
    for idx, name in enumerate(labels):
        info = knowledge.get(name, {})
        class_list.append(
            ClassInfo(
                id=idx,
                name=name,
                description=info.get("description"),
                severity=info.get("severity"),
                pathogen=info.get("pathogen"),
            )
        )

    return ClassesResponse(classes=class_list, total=len(class_list))


# ─── Disease Info ─────────────────────────────────────────────────────────────

@router.get("/disease/{class_name}", response_model=DiseaseInfoResponse, tags=["Knowledge"])
async def disease_info(class_name: str) -> DiseaseInfoResponse:
    """Get detailed disease information from the knowledge base."""
    info = get_disease_info(class_name)
    if not info:
        raise HTTPException(status_code=404, detail=f"No information found for '{class_name}'")

    return DiseaseInfoResponse(
        name=class_name,
        description=info.get("description", ""),
        symptoms=info.get("symptoms", []),
        prevention=info.get("prevention", []),
        severity=info.get("severity", "Unknown"),
        pathogen=info.get("pathogen", "Unknown"),
        favorable_conditions=info.get("favorable_conditions", "Unknown"),
    )


# ─── Model Info ──────────────────────────────────────────────────────────────

@router.get("/model-info", response_model=ModelInfoResponse, tags=["Model"])
async def model_info(
    request: Request,
    settings: Settings = Depends(get_settings),
) -> ModelInfoResponse:
    predictor = get_predictor(request)

    if predictor and predictor.is_loaded:
        return ModelInfoResponse(
            model_name=predictor.model_name,
            model_loaded=True,
            device=predictor.device_name,
            image_size=predictor.image_size,
            num_classes=predictor.num_classes,
            class_labels=predictor.class_labels,
            checkpoint_path=settings.model_checkpoint_path,
            mode="real",
        )
    else:
        return ModelInfoResponse(
            model_name="Vision Transformer (ViT)",
            model_loaded=False,
            device="N/A",
            image_size=224,
            num_classes=0,
            class_labels=[],
            checkpoint_path=settings.model_checkpoint_path,
            mode="unavailable",
        )


# ─── Single Prediction ────────────────────────────────────────────────────────

@router.post("/predict", response_model=PredictionResponse, tags=["Inference"])
async def predict(
    request: Request,
    file: UploadFile = File(..., description="Apple leaf or fruit image"),
    settings: Settings = Depends(get_settings),
) -> PredictionResponse:
    """
    Upload an apple image and receive a disease classification result.
    Automatically detects if the image is NOT an apple and returns an
    appropriate error. Also handles humans holding apples.
    """
    predictor = get_predictor(request)

    # MODE B — model not available
    if not predictor or not predictor.is_loaded:
        raise HTTPException(
            status_code=503,
            detail={
                "error": "model_unavailable",
                "message": (
                    "The classification model is not loaded. "
                    "Please train the ViT model using `python ml/train.py` "
                    "and set MODEL_CHECKPOINT_PATH in your .env file, "
                    "then restart the server."
                ),
            },
        )

    # Validate file header / extension
    validate_image_file(file, settings.max_file_size_bytes)

    # Read bytes, size-check, decode image
    pil_image, _ = await read_and_validate_image(file, settings.max_file_size_bytes)

    # Run inference (now includes smart validation)
    try:
        result = run_inference(predictor, pil_image)
    except ModelUnavailableError as exc:
        logger.error("Inference failed: %s", exc)
        raise HTTPException(status_code=503, detail={"error": "inference_failed", "message": str(exc)})
    except Exception:
        logger.exception("Unexpected inference error")
        raise HTTPException(
            status_code=500,
            detail={"error": "internal_error", "message": "An unexpected error occurred during inference."},
        )

    return result


# ─── Batch Prediction ─────────────────────────────────────────────────────────

@router.post("/batch-predict", response_model=BatchPredictionResponse, tags=["Inference"])
async def batch_predict(
    request: Request,
    files: List[UploadFile] = File(...),
    settings: Settings = Depends(get_settings),
) -> BatchPredictionResponse:
    """
    Upload multiple images and receive individual predictions.
    Maximum 10 images per request.
    """
    predictor = get_predictor(request)

    if not predictor or not predictor.is_loaded:
        raise HTTPException(
            status_code=503,
            detail={"error": "model_unavailable", "message": "Model is not loaded."},
        )

    if len(files) > 10:
        raise HTTPException(status_code=400, detail="Maximum 10 images per batch request.")

    results: List[BatchPredictionItem] = []
    processed = 0

    for file in files:
        try:
            validate_image_file(file, settings.max_file_size_bytes)
            pil_image, _ = await read_and_validate_image(file, settings.max_file_size_bytes)
            prediction = run_inference(predictor, pil_image)
            results.append(BatchPredictionItem(filename=file.filename or "unknown", prediction=prediction))
            processed += 1
        except HTTPException as exc:
            results.append(BatchPredictionItem(filename=file.filename or "unknown", error=str(exc.detail)))
        except Exception:
            logger.exception("Batch item error for %s", file.filename)
            results.append(BatchPredictionItem(filename=file.filename or "unknown", error="Internal error processing this image."))

    return BatchPredictionResponse(
        success=True,
        results=results,
        total=len(files),
        processed=processed,
    )
