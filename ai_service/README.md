# Drishti AI — Python FastAPI Inference Service

FastAPI inference service providing Indian Rupee banknote recognition, RapidOCR text detection, and YOLOv8s object detection.

## Capabilities

1. **Currency Recognition (`/api/predict`):**
   - **Supported Classes (6):** `₹10`, `₹20`, `₹50`, `₹100`, `₹200`, `₹500`
   - **Pipeline:** RapidOCR printed number/word reader + TensorFlow/Keras MobileNetV2 CNN (`models/currency_cnn_model.keras`, 224×224 RGB) + OpenCV HSV chromatic fallback
   - **Confidence Gating:** Controlled by `CONFIDENCE_THRESHOLD` (default `0.50`)
2. **Text Detection (`/api/ocr`):**
   - Runs RapidOCR (`rapidocr-onnxruntime`) and returns `{"text": "...", "lines": ["..."]}` (or empty strings/list when nothing is detected)
3. **Object Detection (`/api/objects`):**
   - Runs pretrained Ultralytics `yolov8s.pt` (COCO classes, `conf=0.3`, `imgsz=640`, loaded safely in `try/except` at startup)
   - Returns deduplicated `objects` (`[{"label": ..., "confidence": ...}]`) and a `summary` string

## Quick Start

### 1. Install Dependencies
```bash
python -m pip install -r ai_service/requirements.txt
```

### 2. Optional Custom Models
- Place the trained currency Keras model at `ai_service/models/currency_cnn_model.keras` (or set `MODEL_PATH`).
- Set `YOLO_MODEL_PATH` if you want to load `yolov8s.pt` from a custom path (defaults to `ai_service/models/yolov8s.pt` if present, otherwise `"yolov8s.pt"`).

### 3. Run Service
From the repository root:
```bash
python -m uvicorn ai_service.app:app --host 0.0.0.0 --port 8000
```

## API Endpoints

- `GET /api/health` (or `/health`) — Server health, Keras/OCR load status, and active classes.
- `GET /api/model/status` (or `/model/status`) — Model availability and configuration.
- `POST /api/predict` (or `/predict`) — Multipart `image` upload for banknote recognition.
- `POST /api/ocr` (or `/ocr`) — Multipart `image` upload returning `{"text": "...", "lines": [...]}`.
- `POST /api/objects` (or `/objects`) — Multipart `image` upload returning `{"objects": [...], "summary": "..."}`.

## Training the Currency Model in Google Colab

See `colab_training_pipeline.py` for the MobileNetV2 transfer-learning pipeline with data augmentation.
