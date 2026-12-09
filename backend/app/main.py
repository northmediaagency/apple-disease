"""
FastAPI application entry point.

Lifecycle:
  startup  → load ViT model (MODE A or MODE B)
  shutdown → release GPU/CPU memory
"""

from __future__ import annotations

import logging

from contextlib import asynccontextmanager
from typing import AsyncGenerator

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.routes import router
from app.core.config import get_settings
from app.models.predictor import ViTPredictor, ModelUnavailableError

# ─── Logging ─────────────────────────────────────────────────────────────────
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s | %(levelname)-8s | %(name)s | %(message)s",
    datefmt="%Y-%m-%d %H:%M:%S",
)
logger = logging.getLogger(__name__)


# ─── Application lifespan ─────────────────────────────────────────────────────

@asynccontextmanager
async def lifespan(app: FastAPI) -> AsyncGenerator[None, None]:
    settings = get_settings()

    predictor = ViTPredictor(
        checkpoint_path=settings.model_checkpoint_path,
        device=settings.device,
    )

    try:
        predictor.load()
        logger.info("✅ Model loaded — running in MODE A (real inference).")
    except ModelUnavailableError as exc:
        logger.warning("⚠️  %s", exc)
        logger.warning("Running in MODE B — API is operational but predictions are disabled.")

    app.state.predictor = predictor

    yield  # Application runs here

    # Cleanup on shutdown
    logger.info("Shutting down — releasing model resources.")
    del app.state.predictor


# ─── App factory ──────────────────────────────────────────────────────────────

def create_app() -> FastAPI:
    settings = get_settings()

    app = FastAPI(
        title=settings.app_name,
        version=settings.app_version,
        description=(
            "Vision Transformer–based apple disease classification API. "
            "Supports Apple Scab, Black Rot, Cedar Apple Rust, and Healthy Apple leaf detection."
        ),
        docs_url="/api/docs",
        redoc_url="/api/redoc",
        openapi_url="/api/openapi.json",
        lifespan=lifespan,
    )

    # CORS
    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.allowed_origins_list,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    # API routes
    app.include_router(router, prefix="/api")

    @app.get("/", tags=["Root"])
    async def root():
        return {
            "message": "Apple Disease Detection API",
            "docs": "/api/docs",
            "health": "/api/health",
        }

    return app


app = create_app()
