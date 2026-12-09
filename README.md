# Apple Fruit Disease Detection Using Vision Transformer (ViT)

A full-stack, deep learning application for foliar disease classification in apple orchards. This system incorporates **Vision Transformers (ViT)** using Hugging Face Transformers and PyTorch on the backend, alongside a **React + TypeScript + Tailwind CSS** dashboard on the frontend.

---

## 🏗 System Architecture

```mermaid
graph TD
    A[Grower / User] -->|Uploads Leaf Photograph| B[React + TypeScript Dashboard]
    B -->|Multipart POST /api/predict| C[FastAPI Backend Server]
    C -->|Image Validation & Preprocessing| D[Image Processing Service - PIL]
    D -->|224x224 Normalized Tensor| E[Vision Transformer Model - ViT]
    E -->|Class Logits & Self-Attention| F[Inference Engine & Softmax]
    F -->|Pathological Details & Probabilities| C
    C -->|JSON Response| B
    B -->|Visual Symptoms, Diagnosis & Recharts| A
```

---

## 🌿 Target Disease Classes

The model classifies uploaded apple leaf or fruit imagery into the following pathology classes (extensible via dataset configuration):

1. **Apple Scab** (*Venturia inaequalis*)
2. **Black Rot** (*Botryosphaeria obtusa*)
3. **Cedar Apple Rust** (*Gymnosporangium juniperi-virginianae*)
4. **Healthy Apple** (Normal Foliage)

---

## 🛠️ Technology Stack

- **Frontend**: React 18, TypeScript, Vite, Tailwind CSS, React Router, Axios, Lucide React, Recharts.
- **Backend**: Python 3.11+, FastAPI, Uvicorn, PyTorch, Hugging Face Transformers, Pillow, Scikit-learn, Pydantic.
- **Deep Learning Model**: Vision Transformer (`google/vit-base-patch16-224` backbone fine-tuned on apple foliar images).

---

## 📂 Project Structure

```
├── backend/
│   ├── app/
│   │   ├── api/routes.py          # FastAPI endpoints (/health, /predict, /classes, /model-info)
│   │   ├── core/config.py         # Pydantic Settings & environment config
│   │   ├── knowledge/diseases.json# Disease descriptions, symptoms, and mitigations
│   │   ├── models/predictor.py    # ViT model loader (Mode A & Mode B handling)
│   │   ├── schemas/prediction.py  # Pydantic request & response schemas
│   │   ├── services/              # Image validation and inference orchestration
│   │   └── main.py                # App entrypoint, CORS, and model lifespan
│   ├── ml/
│   │   ├── dataset.py             # Dataset loader, augmentations, and split builder
│   │   ├── train.py               # ViT fine-tuning script with AdamW & Cosine schedule
│   │   └── evaluate.py            # Confusion matrix & precision/recall metric generator
│   ├── tests/
│   │   └── test_api.py            # Automated tests for health, image checks & predictions
│   ├── requirements.txt
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── components/            # ImageUploader, PredictionCard, ConfidenceChart, etc.
│   │   ├── pages/                 # Home, Analyze, Dashboard, About
│   │   ├── services/api.ts        # Axios API client
│   │   ├── types/api.ts           # TypeScript interfaces for API contracts
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── package.json
│   ├── tailwind.config.js
│   ├── vite.config.ts
│   └── index.html
└── README.md
```

---

## 🚀 Running the Application

The fine-tuned model is stored with Git LFS. Install Git LFS before cloning this repository so the model weights are downloaded with the source.

### 1. Backend Setup

```bash
# Navigate to the backend directory
cd backend

# Create and activate a Python virtual environment
python3 -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Start the FastAPI server (Default port: 8000)
uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

The interactive OpenAPI documentation will be accessible at `http://localhost:8000/api/docs`.

### 2. Frontend Setup

```bash
# Navigate to the frontend directory
cd frontend

# Install node dependencies
npm install

# Start Vite development server
npm run dev
```

Visit `http://localhost:5173` in your browser.

---

## 🧪 Model Training & Evaluation Workflow

### Dataset Preparation
Arrange your dataset (e.g. from Kaggle PlantVillage) in one of the following formats:

```
data/
  Apple___Apple_scab/
  Apple___Black_rot/
  Apple___Cedar_apple_rust/
  Apple___healthy/
```

### Training
```bash
python ml/train.py \
  --data_dir ./data \
  --output_dir ./model_weights/best_model \
  --pretrained google/vit-base-patch16-224 \
  --epochs 20 \
  --batch_size 32 \
  --lr 2e-4
```

### Evaluation
```bash
python ml/evaluate.py \
  --data_dir ./data \
  --checkpoint ./model_weights/best_model \
  --output_dir ./results
```

This generates `metrics.json`, `classification_report.txt`, and a high-resolution `confusion_matrix.png`.

---

## ⚖️ Dual-Mode Architecture (Mode A vs Mode B)

- **Mode A (Model Loaded)**: When fine-tuned weights exist in `MODEL_CHECKPOINT_PATH`, the backend loads the model once at startup and performs live inference.
- **Mode B (Model Unavailable)**: If weights are absent, the application runs gracefully without crashing, indicating standby mode and guiding the operator on dataset fine-tuning.
