"""
train.py — Fine-tune a Vision Transformer on an apple disease dataset.

Usage:
    python ml/train.py \
        --data_dir ./data \
        --output_dir ./model_weights/best_model \
        --pretrained google/vit-base-patch16-224 \
        --epochs 20 \
        --batch_size 32 \
        --lr 2e-4 \
        --seed 42

The script:
  1. Loads a pretrained ViT from HuggingFace Hub.
  2. Replaces the classification head for the dataset's classes.
  3. Fine-tunes with CrossEntropyLoss + AdamW + cosine LR schedule.
  4. Evaluates on the validation set each epoch.
  5. Saves the best checkpoint (by val accuracy) using save_pretrained().
  6. Saves class labels so the API can load them.
"""

from __future__ import annotations

import argparse
import json
import logging
import random
import sys
from pathlib import Path

# Add backend directory to sys.path to allow running as `python ml/train.py`
BACKEND_DIR = Path(__file__).resolve().parent.parent
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

import numpy as np
import torch
import torch.nn as nn
from torch.utils.data import DataLoader
from transformers import ViTForImageClassification, ViTImageProcessor
from transformers import get_cosine_schedule_with_warmup

try:
    from ml.dataset import build_datasets
except ImportError:
    from dataset import build_datasets  # type: ignore

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s | %(levelname)-8s | %(message)s",
)
logger = logging.getLogger(__name__)


# ─── Reproducibility ──────────────────────────────────────────────────────────

def set_seed(seed: int) -> None:
    random.seed(seed)
    np.random.seed(seed)
    torch.manual_seed(seed)
    if torch.cuda.is_available():
        torch.cuda.manual_seed_all(seed)


# ─── Device selection ─────────────────────────────────────────────────────────

def get_device() -> torch.device:
    if torch.cuda.is_available():
        return torch.device("cuda")
    if torch.backends.mps.is_available():
        return torch.device("mps")
    return torch.device("cpu")


# ─── Training loop ────────────────────────────────────────────────────────────

def train_one_epoch(
    model, loader, optimizer, scheduler, criterion, device, epoch: int
) -> tuple[float, float]:
    model.train()
    total_loss = 0.0
    correct = 0
    total = 0

    for step, (images, labels) in enumerate(loader):
        images = images.to(device)
        labels = labels.to(device)

        optimizer.zero_grad()
        outputs = model(pixel_values=images)
        loss = criterion(outputs.logits, labels)
        loss.backward()

        # Gradient clipping for stability
        nn.utils.clip_grad_norm_(model.parameters(), max_norm=1.0)

        optimizer.step()
        scheduler.step()

        total_loss += loss.item()
        preds = outputs.logits.argmax(dim=-1)
        correct += (preds == labels).sum().item()
        total += labels.size(0)

        if step % 20 == 0:
            logger.info(
                "Epoch %d | Step %d/%d | Loss %.4f | Acc %.2f%%",
                epoch, step, len(loader),
                total_loss / (step + 1),
                100 * correct / max(total, 1),
            )

    return total_loss / len(loader), correct / max(total, 1)


@torch.no_grad()
def evaluate(model, loader, criterion, device) -> tuple[float, float]:
    model.eval()
    total_loss = 0.0
    correct = 0
    total = 0

    for images, labels in loader:
        images = images.to(device)
        labels = labels.to(device)
        outputs = model(pixel_values=images)
        loss = criterion(outputs.logits, labels)
        total_loss += loss.item()
        preds = outputs.logits.argmax(dim=-1)
        correct += (preds == labels).sum().item()
        total += labels.size(0)

    return total_loss / len(loader), correct / max(total, 1)


# ─── Main ─────────────────────────────────────────────────────────────────────

def main():
    parser = argparse.ArgumentParser(description="Fine-tune ViT on apple disease dataset")
    parser.add_argument("--data_dir", type=str, required=True, help="Path to dataset root")
    parser.add_argument("--output_dir", type=str, default="./model_weights/best_model")
    parser.add_argument("--pretrained", type=str, default="google/vit-base-patch16-224")
    parser.add_argument("--epochs", type=int, default=20)
    parser.add_argument("--batch_size", type=int, default=32)
    parser.add_argument("--lr", type=float, default=2e-4)
    parser.add_argument("--weight_decay", type=float, default=0.01)
    parser.add_argument("--warmup_ratio", type=float, default=0.1)
    parser.add_argument("--seed", type=int, default=42)
    parser.add_argument("--image_size", type=int, default=224)
    parser.add_argument("--num_workers", type=int, default=4)
    parser.add_argument("--validate_images", action="store_true", help="Verify every image at startup (slow)")
    args = parser.parse_args()

    set_seed(args.seed)
    device = get_device()
    logger.info("Using device: %s", device)
    logger.info("Pretrained model: %s", args.pretrained)

    # ── 1. Build datasets ────────────────────────────────────────────────────
    logger.info("Loading dataset from: %s", args.data_dir)
    train_ds, val_ds, test_ds, class_to_idx, class_names = build_datasets(
        args.data_dir,
        image_size=args.image_size,
        seed=args.seed,
        validate=args.validate_images,
    )
    logger.info("Classes: %s", class_names)
    logger.info("Train: %d | Val: %d | Test: %d", len(train_ds), len(val_ds), len(test_ds))

    train_loader = DataLoader(
        train_ds, batch_size=args.batch_size, shuffle=True,
        num_workers=args.num_workers, pin_memory=True,
    )
    val_loader = DataLoader(
        val_ds, batch_size=args.batch_size, shuffle=False,
        num_workers=args.num_workers, pin_memory=True,
    )

    # ── 2. Load pretrained ViT ───────────────────────────────────────────────
    id2label = {i: name for i, name in enumerate(class_names)}
    label2id = {name: i for i, name in enumerate(class_names)}

    model = ViTForImageClassification.from_pretrained(
        args.pretrained,
        num_labels=len(class_names),
        id2label=id2label,
        label2id=label2id,
        ignore_mismatched_sizes=True,  # Replace classification head
    )
    model.to(device)

    # Save the image processor for later inference use
    processor = ViTImageProcessor.from_pretrained(args.pretrained)

    # ── 3. Optimizer + scheduler ─────────────────────────────────────────────
    optimizer = torch.optim.AdamW(
        model.parameters(), lr=args.lr, weight_decay=args.weight_decay
    )
    total_steps = len(train_loader) * args.epochs
    warmup_steps = int(total_steps * args.warmup_ratio)
    scheduler = get_cosine_schedule_with_warmup(optimizer, warmup_steps, total_steps)
    criterion = nn.CrossEntropyLoss()

    # ── 4. Training loop ─────────────────────────────────────────────────────
    best_val_acc = 0.0
    history = []
    output_path = Path(args.output_dir)

    for epoch in range(1, args.epochs + 1):
        train_loss, train_acc = train_one_epoch(
            model, train_loader, optimizer, scheduler, criterion, device, epoch
        )
        val_loss, val_acc = evaluate(model, val_loader, criterion, device)

        logger.info(
            "Epoch %d/%d — Train loss %.4f acc %.2f%% | Val loss %.4f acc %.2f%%",
            epoch, args.epochs,
            train_loss, 100 * train_acc,
            val_loss, 100 * val_acc,
        )
        history.append({
            "epoch": epoch,
            "train_loss": train_loss, "train_acc": train_acc,
            "val_loss": val_loss, "val_acc": val_acc,
        })

        # Save best checkpoint
        if val_acc > best_val_acc:
            best_val_acc = val_acc
            logger.info("  ✅ New best val accuracy: %.2f%% — saving checkpoint", 100 * best_val_acc)
            output_path.mkdir(parents=True, exist_ok=True)
            model.save_pretrained(str(output_path))
            processor.save_pretrained(str(output_path))

    # ── 5. Save training history and class config ─────────────────────────────
    with open(output_path / "training_history.json", "w") as f:
        json.dump(history, f, indent=2)

    logger.info("\n🎉 Training complete. Best val accuracy: %.2f%%", 100 * best_val_acc)
    logger.info("Checkpoint saved to: %s", output_path)
    logger.info("Now run: python ml/evaluate.py --data_dir %s --checkpoint %s", args.data_dir, output_path)


if __name__ == "__main__":
    main()
