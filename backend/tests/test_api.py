"""
Backend tests — health endpoint, image validation, prediction endpoint.

Run:
    cd backend
    pytest tests/ -v

These tests mock the ViT predictor so they work WITHOUT a trained checkpoint.
"""

from __future__ import annotations

import io
from unittest.mock import MagicMock

import pytest
from fastapi.testclient import TestClient
from PIL import Image

from app.main import create_app


# ─── Fixtures ────────────────────────────────────────────────────────────────

def _make_jpg_bytes(width: int = 224, height: int = 224) -> bytes:
    """Create a minimal valid JPEG in memory."""
    buf = io.BytesIO()
    img = Image.new("RGB", (width, height), color=(100, 150, 80))
    img.save(buf, format="JPEG")
    return buf.getvalue()


@pytest.fixture()
def mock_predictor_loaded():
    """Returns a MagicMock that simulates a successfully loaded predictor."""
    predictor = MagicMock()
    predictor.is_loaded = True
    predictor.device_name = "cpu"
    predictor.model_name = "Fine-tuned VIT (4 classes)"
    predictor.class_labels = ["Apple Scab", "Black Rot", "Cedar Apple Rust", "Healthy"]
    predictor.num_classes = 4
    predictor.image_size = 224
    predictor.predict.return_value = {
        "predicted_class": "Healthy",
        "confidence": 0.92,
        "top_predictions": [
            {"class_name": "Healthy", "confidence": 0.92},
            {"class_name": "Apple Scab", "confidence": 0.05},
            {"class_name": "Black Rot", "confidence": 0.02},
            {"class_name": "Cedar Apple Rust", "confidence": 0.01},
        ],
        "low_confidence_warning": False,
    }
    return predictor


@pytest.fixture()
def mock_predictor_unloaded():
    predictor = MagicMock()
    predictor.is_loaded = False
    predictor.device_name = "cpu"
    predictor.model_name = "Not loaded"
    return predictor


@pytest.fixture()
def client_loaded(mock_predictor_loaded):
    app = create_app()
    with TestClient(app) as c:
        app.state.predictor = mock_predictor_loaded
        yield c


@pytest.fixture()
def client_unloaded(mock_predictor_unloaded):
    app = create_app()
    with TestClient(app) as c:
        app.state.predictor = mock_predictor_unloaded
        yield c


# ─── Health endpoint ──────────────────────────────────────────────────────────

class TestHealth:
    def test_health_model_loaded(self, client_loaded):
        res = client_loaded.get("/api/health")
        assert res.status_code == 200
        data = res.json()
        assert data["status"] == "ok"
        assert data["model_loaded"] is True

    def test_health_model_unloaded(self, client_unloaded):
        res = client_unloaded.get("/api/health")
        assert res.status_code == 200
        data = res.json()
        assert data["status"] == "ok"
        assert data["model_loaded"] is False


# ─── Classes endpoint ─────────────────────────────────────────────────────────

class TestClasses:
    def test_classes_returns_list(self, client_loaded):
        res = client_loaded.get("/api/classes")
        assert res.status_code == 200
        data = res.json()
        assert "classes" in data
        assert data["total"] > 0

    def test_classes_have_names(self, client_loaded):
        res = client_loaded.get("/api/classes")
        classes = res.json()["classes"]
        for c in classes:
            assert "name" in c


# ─── Model info endpoint ──────────────────────────────────────────────────────

class TestModelInfo:
    def test_model_info_loaded(self, client_loaded):
        res = client_loaded.get("/api/model-info")
        assert res.status_code == 200
        data = res.json()
        assert data["model_loaded"] is True
        assert data["mode"] == "real"
        assert data["num_classes"] == 4

    def test_model_info_unavailable(self, client_unloaded):
        res = client_unloaded.get("/api/model-info")
        assert res.status_code == 200
        data = res.json()
        assert data["model_loaded"] is False
        assert data["mode"] == "unavailable"


# ─── Predict endpoint ─────────────────────────────────────────────────────────

class TestPredict:
    def test_predict_valid_image(self, client_loaded):
        img_bytes = _make_jpg_bytes()
        res = client_loaded.post(
            "/api/predict",
            files={"file": ("apple.jpg", img_bytes, "image/jpeg")},
        )
        assert res.status_code == 200
        data = res.json()
        assert data["success"] is True
        assert "predicted_class" in data
        assert 0.0 <= data["confidence"] <= 1.0
        assert len(data["top_predictions"]) > 0

    def test_predict_model_unavailable(self, client_unloaded):
        img_bytes = _make_jpg_bytes()
        res = client_unloaded.post(
            "/api/predict",
            files={"file": ("apple.jpg", img_bytes, "image/jpeg")},
        )
        assert res.status_code == 503

    def test_predict_invalid_content_type(self, client_loaded):
        res = client_loaded.post(
            "/api/predict",
            files={"file": ("doc.pdf", b"PDF content", "application/pdf")},
        )
        assert res.status_code == 415

    def test_predict_empty_file(self, client_loaded):
        res = client_loaded.post(
            "/api/predict",
            files={"file": ("empty.jpg", b"", "image/jpeg")},
        )
        assert res.status_code in (400, 422)

    def test_predict_corrupt_image(self, client_loaded):
        res = client_loaded.post(
            "/api/predict",
            files={"file": ("bad.jpg", b"not_an_image_at_all!!!", "image/jpeg")},
        )
        assert res.status_code in (422, 415)

    def test_predict_no_file(self, client_loaded):
        res = client_loaded.post("/api/predict")
        assert res.status_code == 422  # FastAPI validation error


# ─── Batch predict endpoint ────────────────────────────────────────────────────

class TestBatchPredict:
    def test_batch_predict_two_images(self, client_loaded):
        img1 = _make_jpg_bytes()
        img2 = _make_jpg_bytes(100, 100)
        res = client_loaded.post(
            "/api/batch-predict",
            files=[
                ("files", ("apple1.jpg", img1, "image/jpeg")),
                ("files", ("apple2.jpg", img2, "image/jpeg")),
            ],
        )
        assert res.status_code == 200
        data = res.json()
        assert data["total"] == 2
        assert data["processed"] == 2
