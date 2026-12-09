"""
dataset.py — PlantVillage / custom apple disease dataset utilities.

Supports two directory layouts:

Layout A (split):
  data/
    train/
      Apple___Apple_scab/
      Apple___Black_rot/
      Apple___Cedar_apple_rust/
      Apple___healthy/
    val/
      ...
    test/
      ...

Layout B (single root, auto-split):
  data/
    Apple___Apple_scab/
    Apple___Black_rot/
    Apple___Cedar_apple_rust/
    Apple___healthy/

Usage:
  python ml/dataset.py --data_dir ./data --verify
"""

from __future__ import annotations

import argparse
import random
from pathlib import Path
from typing import Dict, List, Tuple

from PIL import Image, UnidentifiedImageError
from torch.utils.data import Dataset
from torchvision import transforms


# ─── Label normalisation ──────────────────────────────────────────────────────

def normalise_label(raw_name: str) -> str:
    """
    Convert raw folder names (e.g. 'Apple___Apple_scab') to human-readable
    class names (e.g. 'Apple Scab').

    Rules:
      - Strip leading 'Apple___' prefix if present.
      - Replace underscores with spaces.
      - Title-case the result.
    """
    name = raw_name
    for prefix in ("Apple___", "apple___"):
        if name.startswith(prefix):
            name = name[len(prefix):]
            break
    name = name.replace("_", " ").strip()
    return name.title()


# ─── Dataset class ────────────────────────────────────────────────────────────

class AppleDiseaseDataset(Dataset):
    """
    PyTorch Dataset for apple disease images.

    Args:
        root_dir:   Path to the split directory (e.g., data/train).
        class_to_idx: Pre-built mapping {class_name: int}.
        transform:  torchvision / albumentations transform pipeline.
        validate:   If True, skip unreadable images at construction time.
    """

    def __init__(
        self,
        root_dir: str,
        class_to_idx: Dict[str, int],
        transform=None,
        validate: bool = False,
    ) -> None:
        self.root_dir = Path(root_dir)
        self.class_to_idx = class_to_idx
        self.transform = transform
        self.samples: List[Tuple[Path, int]] = []

        self._build_sample_list(validate)

    def _build_sample_list(self, validate: bool) -> None:
        for class_dir in sorted(self.root_dir.iterdir()):
            if not class_dir.is_dir():
                continue
            label = normalise_label(class_dir.name)
            if label not in self.class_to_idx:
                # Unknown class — skip silently
                continue
            idx = self.class_to_idx[label]
            for img_path in class_dir.glob("*"):
                if img_path.suffix.lower() not in {".jpg", ".jpeg", ".png", ".bmp", ".tiff"}:
                    continue
                if validate:
                    try:
                        with Image.open(img_path) as img:
                            img.verify()
                    except (UnidentifiedImageError, Exception):
                        continue  # Skip corrupt images
                self.samples.append((img_path, idx))

    def __len__(self) -> int:
        return len(self.samples)

    def __getitem__(self, index: int):
        img_path, label = self.samples[index]
        image = Image.open(img_path).convert("RGB")
        if self.transform:
            image = self.transform(image)
        return image, label


# ─── Transforms ──────────────────────────────────────────────────────────────

def get_train_transforms(image_size: int = 224) -> transforms.Compose:
    return transforms.Compose([
        transforms.RandomResizedCrop(image_size, scale=(0.8, 1.0)),
        transforms.RandomHorizontalFlip(),
        transforms.RandomVerticalFlip(p=0.2),
        transforms.ColorJitter(brightness=0.2, contrast=0.2, saturation=0.2, hue=0.05),
        transforms.RandomRotation(15),
        transforms.ToTensor(),
        transforms.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225]),
    ])


def get_eval_transforms(image_size: int = 224) -> transforms.Compose:
    return transforms.Compose([
        transforms.Resize((image_size, image_size)),
        transforms.ToTensor(),
        transforms.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225]),
    ])


# ─── Dataset builder ─────────────────────────────────────────────────────────

def build_datasets(
    data_dir: str,
    image_size: int = 224,
    val_split: float = 0.15,
    test_split: float = 0.10,
    seed: int = 42,
    validate: bool = False,
) -> Tuple[AppleDiseaseDataset, AppleDiseaseDataset, AppleDiseaseDataset, Dict[str, int], List[str]]:
    """
    Build train / val / test datasets from a data directory.

    Supports both split layout (train/val/test subdirs) and
    flat layout (class folders at root level, auto-split).

    Returns:
        (train_ds, val_ds, test_ds, class_to_idx, class_names)
    """
    data_path = Path(data_dir)
    train_dir = data_path / "train"
    val_dir = data_path / "val"
    test_dir = data_path / "test"

    if train_dir.is_dir():
        # Layout A — pre-split
        class_names = sorted(
            normalise_label(d.name)
            for d in train_dir.iterdir()
            if d.is_dir()
        )
        class_to_idx = {name: i for i, name in enumerate(class_names)}

        train_ds = AppleDiseaseDataset(
            str(train_dir), class_to_idx,
            transform=get_train_transforms(image_size), validate=validate,
        )
        val_ds = AppleDiseaseDataset(
            str(val_dir) if val_dir.is_dir() else str(train_dir),
            class_to_idx,
            transform=get_eval_transforms(image_size), validate=validate,
        )
        test_ds = AppleDiseaseDataset(
            str(test_dir) if test_dir.is_dir() else str(val_dir if val_dir.is_dir() else train_dir),
            class_to_idx,
            transform=get_eval_transforms(image_size), validate=validate,
        )
    else:
        # Layout B — flat, auto-split
        class_names = sorted(
            normalise_label(d.name)
            for d in data_path.iterdir()
            if d.is_dir()
        )
        class_to_idx = {name: i for i, name in enumerate(class_names)}

        # Collect all samples and shuffle
        all_samples: List[Tuple[str, int]] = []
        for class_dir in data_path.iterdir():
            if not class_dir.is_dir():
                continue
            label = normalise_label(class_dir.name)
            if label not in class_to_idx:
                continue
            idx = class_to_idx[label]
            for img_path in class_dir.glob("*"):
                if img_path.suffix.lower() in {".jpg", ".jpeg", ".png", ".bmp", ".tiff"}:
                    all_samples.append((str(img_path), idx))

        random.seed(seed)
        random.shuffle(all_samples)

        n = len(all_samples)
        n_test = int(n * test_split)
        n_val = int(n * val_split)
        test_samples = all_samples[:n_test]
        val_samples = all_samples[n_test: n_test + n_val]
        train_samples = all_samples[n_test + n_val:]

        def _make_ds(samples, transform):
            ds = AppleDiseaseDataset.__new__(AppleDiseaseDataset)
            ds.root_dir = data_path
            ds.class_to_idx = class_to_idx
            ds.transform = transform
            ds.samples = [(Path(p), i) for p, i in samples]
            return ds

        train_ds = _make_ds(train_samples, get_train_transforms(image_size))
        val_ds = _make_ds(val_samples, get_eval_transforms(image_size))
        test_ds = _make_ds(test_samples, get_eval_transforms(image_size))

    return train_ds, val_ds, test_ds, class_to_idx, class_names


# ─── CLI verification ─────────────────────────────────────────────────────────

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Verify dataset structure")
    parser.add_argument("--data_dir", type=str, required=True)
    parser.add_argument("--verify", action="store_true", help="Check each image file")
    args = parser.parse_args()

    train_ds, val_ds, test_ds, class_to_idx, class_names = build_datasets(
        args.data_dir, validate=args.verify
    )

    print(f"\n✅ Dataset loaded from: {args.data_dir}")
    print(f"   Classes ({len(class_names)}): {class_names}")
    print(f"   Train samples : {len(train_ds)}")
    print(f"   Val   samples : {len(val_ds)}")
    print(f"   Test  samples : {len(test_ds)}")
