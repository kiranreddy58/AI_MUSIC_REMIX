# 🚀 AI Music Remix Backend

The backend of AI Music Remix is a hybrid system designed for both flexibility and performance. It consists of a Node.js server for API orchestration and high-performance FFmpeg filtering, and a Python server for deep audio analysis using Librosa.

## 📁 Directory Structure

- `/routes`: Express.js API endpoints.
- `/uploads`: Temporary storage for raw and processed audio.
- `server.js`: The main entry point for the Node.js API.
- `main.py`: The entry point for the Python processing server.
- `worker.js`: Handles background audio tasks (if enabled).

## 🛠️ Components

### 🟢 Node.js (Express + FFmpeg)
Handles file uploads, job management, and basic audio transformations using FFmpeg.
- **Dependencies**: `express`, `multer`, `fluent-ffmpeg`, `cors`
- **Commands**:
  - `npm install`
  - `npm run dev` (starts server with nodemon)

### 🟡 Python (FastAPI + Librosa)
Provides advanced audio processing, including pitch shifting and time stretching with high fidelity.
- **Dependencies**: `fastapi`, `librosa`, `numpy`, `soundfile`
- **Commands**:
  - `pip install -r requirements.txt`
  - `python main.py`

## ⚙️ Environment Configuration

Ensure you have a `.env` file in this directory with the following:
```env
PORT=5000
# Add database or other config here if needed
```

## 🔌 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/upload` | Upload a raw audio file. |
| POST | `/api/remix` | Request a remix with mood/intensity args. |
| GET | `/` | Health check. |

---
*Note: Make sure FFmpeg is installed on your system and accessible via the command line.*
