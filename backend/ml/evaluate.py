"""
evaluate.py — Evaluate a fine-tuned ViT checkpoint on the test split.

Usage:
    python ml/evaluate.py \
        --data_dir ./data \
        --checkpoint ./model_weights/best_model \
        --output_dir ./results

Outputs:
  results/
    metrics.json          — accuracy, precision, recall, F1 (per-class + macro)
    confusion_matrix.png  — heatmap
    classification_report.txt
"""

from __future__ import annotations

import argparse
import json
import logging
import os
import sys
from pathlib import Path

# Add backend directory to sys.path to allow running as `python ml/evaluate.py`
BACKEND_DIR = Path(__file__).resolve().parent.parent
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

import matplotlib.pyplot as plt
import numpy as np
import seaborn as sns
import torch
from sklearn.metrics import (
    accuracy_score,
    classification_report,
    confusion_matrix,
    f1_score,
    precision_score,
    recall_score,
)
from torch.utils.data import DataLoader
from transformers import ViTForImageClassification

try:
    from ml.dataset import build_datasets
except ImportError:
    from dataset import build_datasets  # type: ignore

logging.basicConfig(level=logging.INFO, format="%(asctime)s | %(levelname)-8s | %(message)s")
logger = logging.getLogger(__name__)


def get_device() -> torch.device:
    if torch.cuda.is_available():
        return torch.device("cuda")
    if torch.backends.mps.is_available():
        return torch.device("mps")
    return torch.device("cpu")


@torch.no_grad()
def collect_predictions(model, loader, device) -> tuple[list, list]:
    model.eval()
    all_preds, all_labels = [], []
    for images, labels in loader:
        images = images.to(device)
        outputs = model(pixel_values=images)
        preds = outputs.logits.argmax(dim=-1).cpu().numpy()
        all_preds.extend(preds)
        all_labels.extend(labels.numpy())
    return all_preds, all_labels


def plot_confusion_matrix(cm: np.ndarray, class_names: list, output_path: Path) -> None:
    fig, ax = plt.subplots(figsize=(max(6, len(class_names) * 2), max(5, len(class_names) * 1.8)))
    sns.heatmap(
        cm, annot=True, fmt="d", cmap="YlOrRd",
        xticklabels=class_names, yticklabels=class_names,
        ax=ax, linewidths=0.5, linecolor="gray",
    )
    ax.set_xlabel("Predicted", fontsize=12)
    ax.set_ylabel("Actual", fontsize=12)
    ax.set_title("Confusion Matrix — Apple Disease ViT", fontsize=14, fontweight="bold")
    plt.tight_layout()
    plt.savefig(str(output_path), dpi=150)
    plt.close()
    logger.info("Confusion matrix saved: %s", output_path)


def main():
    parser = argparse.ArgumentParser(description="Evaluate fine-tuned ViT")
    parser.add_argument("--data_dir", type=str, required=True)
    parser.add_argument("--checkpoint", type=str, required=True)
    parser.add_argument("--output_dir", type=str, default="./results")
    parser.add_argument("--batch_size", type=int, default=32)
    parser.add_argument("--num_workers", type=int, default=4)
    parser.add_argument("--seed", type=int, default=42)
    args = parser.parse_args()

    device = get_device()
    logger.info("Device: %s", device)

    # ── Load model ───────────────────────────────────────────────────────────
    if not os.path.isdir(args.checkpoint):
        raise FileNotFoundError(f"Checkpoint not found: {args.checkpoint}")

    logger.info("Loading checkpoint: %s", args.checkpoint)
    model = ViTForImageClassification.from_pretrained(args.checkpoint)
    model.to(device)
    class_names = list(model.config.id2label.values())

    # ── Load test dataset ────────────────────────────────────────────────────
    _, _, test_ds, class_to_idx, _ = build_datasets(args.data_dir, seed=args.seed)
    test_loader = DataLoader(test_ds, batch_size=args.batch_size, shuffle=False, num_workers=args.num_workers)

    logger.info("Test samples: %d | Classes: %s", len(test_ds), class_names)

    # ── Run predictions ──────────────────────────────────────────────────────
    preds, labels = collect_predictions(model, test_loader, device)

    # ── Metrics ──────────────────────────────────────────────────────────────
    acc = accuracy_score(labels, preds)
    precision = precision_score(labels, preds, average="weighted", zero_division=0)
    recall = recall_score(labels, preds, average="weighted", zero_division=0)
    f1 = f1_score(labels, preds, average="weighted", zero_division=0)
    report = classification_report(labels, preds, target_names=class_names, zero_division=0)
    cm = confusion_matrix(labels, preds)

    logger.info("\n%s", report)
    logger.info("Overall — Acc: %.4f | Precision: %.4f | Recall: %.4f | F1: %.4f", acc, precision, recall, f1)

    # ── Save outputs ─────────────────────────────────────────────────────────
    output_dir = Path(args.output_dir)
    output_dir.mkdir(parents=True, exist_ok=True)

    # Metrics JSON
    metrics = {
        "accuracy": acc,
        "precision_weighted": precision,
        "recall_weighted": recall,
        "f1_weighted": f1,
        "num_test_samples": len(test_ds),
        "classes": class_names,
        "per_class": {},
    }
    per_class_precision = precision_score(labels, preds, average=None, zero_division=0)
    per_class_recall = recall_score(labels, preds, average=None, zero_division=0)
    per_class_f1 = f1_score(labels, preds, average=None, zero_division=0)
    for i, name in enumerate(class_names):
        metrics["per_class"][name] = {
            "precision": float(per_class_precision[i]),
            "recall": float(per_class_recall[i]),
            "f1": float(per_class_f1[i]),
        }

    with open(output_dir / "metrics.json", "w") as f:
        json.dump(metrics, f, indent=2)
    logger.info("Metrics saved: %s/metrics.json", output_dir)

    # Classification report text
    with open(output_dir / "classification_report.txt", "w") as f:
        f.write(report)

    # Confusion matrix plot
    plot_confusion_matrix(cm, class_names, output_dir / "confusion_matrix.png")

    logger.info("\n✅ Evaluation complete. Results in: %s", output_dir)


if __name__ == "__main__":
    main()
