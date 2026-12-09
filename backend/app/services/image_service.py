"""
Image validation and preprocessing service.

Handles:
  - File type / size validation
  - Corrupt image detection
  - Conversion to PIL Image
"""

import io
import logging
from typing import Tuple

from fastapi import UploadFile, HTTPException
from PIL import Image, UnidentifiedImageError

try:
    import pillow_heif
    pillow_heif.register_heif_opener()
except ImportError:
    pass

logger = logging.getLogger(__name__)

ALLOWED_CONTENT_TYPES = {
    "image/jpeg",
    "image/jpg",
    "image/png",
    "image/webp",
    "image/bmp",
    "image/tiff",
    "image/avif",
    "image/heic",
    "image/heif",
}

ALLOWED_EXTENSIONS = {
    ".jpg", ".jpeg", ".png", ".webp", ".bmp", ".tiff", ".tif",
    ".avif", ".heic", ".heif"
}


def validate_image_file(
    file: UploadFile,
    max_size_bytes: int,
) -> None:
    filename = file.filename or ""
    ext = "." + filename.rsplit(".", 1)[-1].lower() if "." in filename else ""

    # Check content type header (or fallback to extension if application/octet-stream)
    content_type = (file.content_type or "").lower()
    if content_type not in ALLOWED_CONTENT_TYPES:
        if content_type in ("application/octet-stream", "") and ext in ALLOWED_EXTENSIONS:
            pass  # Allow filename extension detection
        else:
            raise HTTPException(
                status_code=415,
                detail=f"Unsupported file type '{content_type}'. "
                f"Accepted types: JPEG, PNG, WEBP, AVIF, HEIC, BMP, TIFF.",
            )
    if ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=415,
            detail=f"File extension '{ext}' is not supported.",
        )


async def read_and_validate_image(
    file: UploadFile,
    max_size_bytes: int,
) -> Tuple[Image.Image, bytes]:
    """
    Read the uploaded file, check size, and attempt to decode as a PIL Image.

    Returns:
        (pil_image, raw_bytes) tuple

    Raises:
        HTTPException on validation failure.
    """
    try:
        raw_bytes = await file.read()
    except Exception as exc:
        logger.error("Failed to read upload: %s", exc)
        raise HTTPException(status_code=400, detail="Could not read the uploaded file.")

    # Size check
    if len(raw_bytes) > max_size_bytes:
        raise HTTPException(
            status_code=413,
            detail=f"File too large. Maximum allowed size is "
            f"{max_size_bytes // (1024 * 1024)} MB.",
        )

    if len(raw_bytes) == 0:
        raise HTTPException(status_code=400, detail="Uploaded file is empty.")

    # Attempt PIL decode
    try:
        image = Image.open(io.BytesIO(raw_bytes))
        image.verify()  # Detects corrupt files
        # Re-open after verify (verify() exhausts the file pointer)
        image = Image.open(io.BytesIO(raw_bytes)).convert("RGB")
    except UnidentifiedImageError:
        raise HTTPException(
            status_code=422,
            detail="The uploaded file could not be decoded as a valid image.",
        )
    except Exception as exc:
        logger.error("Image decode error: %s", exc)
        raise HTTPException(
            status_code=422,
            detail="Image file appears to be corrupt or in an unsupported format.",
        )

    return image, raw_bytes
