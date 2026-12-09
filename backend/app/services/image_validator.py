"""
Strict biological image validator — determines whether an uploaded image
contains an apple specimen (leaf foliage or apple fruit), or an unrelated
photo (human portrait, animal, object, landscape, room).
"""

from __future__ import annotations

import logging
from dataclasses import dataclass
from enum import Enum
from typing import Optional, Tuple

import numpy as np
from PIL import Image

logger = logging.getLogger(__name__)


class ImageCategory(str, Enum):
    APPLE = "apple"
    NOT_APPLE = "not_apple"


@dataclass
class ValidationResult:
    category: ImageCategory
    is_valid: bool
    message: Optional[str] = None


def _check_apple_presence(image: Image.Image) -> Tuple[bool, str]:
    """
    Determine if the image contains an apple specimen (leaf foliage or fruit)
    or if it is an unrelated image (human portrait, animal, room, furniture).
    """
    img = image.copy().convert("RGB").resize((160, 160))
    arr = np.array(img, dtype=np.float32)
    r, g, b = arr[:, :, 0], arr[:, :, 1], arr[:, :, 2]
    total_px = 160.0 * 160.0

    # YCbCr Color Space (standard for skin & fruit pigmentation separation)
    cb = 128.0 - 0.168736 * r - 0.331264 * g + 0.5 * b
    cr = 128.0 + 0.5 * r - 0.418688 * g - 0.081312 * b

    # HSV Color Space
    hsv = np.array(img.convert("HSV"), dtype=np.float32)
    h, s, v = hsv[:, :, 0], hsv[:, :, 1], hsv[:, :, 2]

    # 1. Foliage: Chlorophyll Excess Green Index
    leaf_mask = (g > 55) & (g > r * 1.08) & (g > b * 1.08) & (2 * g - r - b > 12)
    leaf_ratio = float(np.sum(leaf_mask)) / total_px

    # 2. Authentic Apple Fruit:
    # Rich red apple cuticle: Cr > 168 (distinct from casual red fabric)
    rich_red_mask = (cr > 168) & (r > g * 1.15) & (r > b * 1.2)
    rich_red_ratio = float(np.sum(rich_red_mask)) / total_px

    # Golden / Yellow apple: Cb < 80 & warm hue (16-55) & saturation > 45 & brightness > 65
    golden_yellow_mask = (cb < 80) & (h >= 16) & (h <= 55) & (s > 45) & (v > 65)
    golden_yellow_ratio = float(np.sum(golden_yellow_mask)) / total_px

    # Green apple (Granny Smith):
    green_apple_mask = (h >= 50) & (h <= 105) & (s > 45) & (v > 50) & (g > r)
    green_apple_ratio = float(np.sum(green_apple_mask)) / total_px

    apple_fruit_ratio = rich_red_ratio + golden_yellow_ratio + green_apple_ratio

    # 3. Human Skin Detection (YCbCr peer-reviewed boundaries + RGB dominance):
    human_skin_mask = (cb >= 77) & (cb <= 127) & (cr >= 133) & (cr <= 173) & (r > g) & (g > b)
    human_skin_ratio = float(np.sum(human_skin_mask)) / total_px

    has_leaf_evidence = leaf_ratio >= 0.05
    has_fruit_evidence = apple_fruit_ratio >= 0.04
    is_human_photo = human_skin_ratio >= 0.05 and not has_leaf_evidence and (apple_fruit_ratio < 0.18 or human_skin_ratio > apple_fruit_ratio)

    logger.info(
        "Specimen Check: leaf=%.3f, fruit=%.3f (red=%.3f, yellow=%.3f), skin=%.3f",
        leaf_ratio, apple_fruit_ratio, rich_red_ratio, golden_yellow_ratio, human_skin_ratio
    )

    # Human portrait without valid apple:
    if is_human_photo:
        return False, "Human photograph detected with no apple present. Please upload an apple leaf or fruit photo for disease diagnosis."

    # General non-apple (animals, furniture, blue sky, random indoor room):
    if not has_leaf_evidence and not has_fruit_evidence:
        return False, "No apple detected. Please upload an apple leaf or fruit photo for disease diagnosis."

    return True, "Valid apple specimen"


def validate_image_content(
    image: Image.Image,
    top_confidence: float,
) -> ValidationResult:
    """Validate whether the image is an apple specimen."""
    is_valid, message = _check_apple_presence(image)

    if not is_valid:
        return ValidationResult(
            category=ImageCategory.NOT_APPLE,
            is_valid=False,
            message=message,
        )

    return ValidationResult(
        category=ImageCategory.APPLE,
        is_valid=True,
    )
