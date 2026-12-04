# Drishti AI — Backend Server

Node.js / Express proxy server that sits between the Drishti AI frontend and the Python FastAPI AI service.

---

## Quick Start

```bash
# 1. Install dependencies (from server/)
npm install

# 2. Start in development mode (auto-restart on save, Node ≥ 18.11)
npm run dev

# 3. Or start in production mode (or run `npm run server` from the repo root)
npm start
```

The server starts on **http://0.0.0.0:3001** by default.

---

## Environment Variables

| Variable | Default | Description |
| --- | --- | --- |
| `PORT` | `3001` | Port the Express server listens on. |
| `HOST` | `0.0.0.0` | Network host interface to bind. |
| `PYTHON_MODEL_SERVICE_URL` | `http://127.0.0.1:8000` | Base URL of the Python FastAPI AI service. |
| `ALLOWED_ORIGINS` | `http://localhost:5173,http://localhost:3000,http://localhost:8080` | Comma-separated list of allowed CORS origins (private LAN and Capacitor origins are also permitted). |

Variables are loaded from the root `.env` file via **dotenv**.

---

## API Documentation

### `GET /api/health`
Backend liveness check.

### `GET /api/model/status`
Checks whether the Python AI service is reachable and returns model availability metadata.

### `POST /api/predict`
Proxies an `image` multipart upload (`jpeg`, `jpg`, `png`, `webp`, ≤ 10 MB) to `${PYTHON_MODEL_SERVICE_URL}/api/predict` for Indian Rupee denomination recognition.

**Success Response `200`**
```json
{
  "success": true,
  "status": "success",
  "data": {
    "denomination": "₹500",
    "confidence": 0.97,
    "engine": "rapidocr+cnn",
    "status": "success",
    "timestamp": "2026-11-24T12:00:00.000Z"
  }
}
```
If `denomination === "uncertain"` or `confidence < 0.5`, `success` is `false` and `status` / `data.status` are `"uncertain"`.

### `POST /api/ocr`
Proxies an `image` multipart upload to `${PYTHON_MODEL_SERVICE_URL}/api/ocr` for RapidOCR text extraction.

**Success Response `200`**
```json
{
  "text": "HELLO WORLD",
  "lines": ["HELLO", "WORLD"]
}
```

### `POST /api/objects`
Proxies an `image` multipart upload to `${PYTHON_MODEL_SERVICE_URL}/api/objects` for YOLOv8s object detection.

**Success Response `200`**
```json
{
  "objects": [
    { "label": "chair", "confidence": 0.82 }
  ],
  "summary": "chair, bottle and person"
}
```

---

## Error Handling

| Status | Scenario |
| --- | --- |
| `400` | Missing image, unsupported file type, or file larger than 10 MB |
| `404` | Unknown route |
| `502` | Python AI service returned an unexpected error |
| `503` | Python AI service is unreachable or required model is unavailable |
| `504` | Python AI inference timed out (> 45 s) |
| `500` | Unexpected internal server error |

---

## Project Structure

```text
server/
├── index.js        # Express application entry point
├── package.json    # Project metadata & dependencies
└── README.md       # This file
```
