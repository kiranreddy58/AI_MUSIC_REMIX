# 🎵 AI Music Remix

AI Music Remix is a powerful, full-stack application that allows users to upload audio tracks and transform them using AI-driven mood-based processing. Whether you want to turn a song into a "chill" lofi track or a "happy" party anthem, this tool uses advanced audio processing to reshape your music.

![AI Music Remix Banner](https://img.shields.io/badge/AI-Music_Remix-blueviolet?style=for-the-badge&logo=music)

## 🌟 Features

- **Mood-Based Transformation**: Automatically adjust tempo, pitch, and filters based on keywords like "happy", "sad", "chill", or "energetic".
- **Intensity Control**: Fine-tune the strength of the AI transformation.
- **Dual Backend Support**:
  - **Python (FastAPI + Librosa)**: High-fidelity audio analysis and transformation.
  - **Node.js (Express + FFmpeg)**: High-performance streaming and filtering.
- **Modern React Frontend**: A sleek, responsive interface for seamless user interaction.
- **Real-time Processing**: Fast turnaround for remixed tracks.

## 🛠️ Tech Stack

- **Frontend**: React, Vite, CSS3
- **Backend (Python)**: FastAPI, Librosa, SoundFile, Uvicorn
- **Backend (Node.js)**: Express, Fluent-FFmpeg, Multer
- **Audio Processing**: FFmpeg, Librosa

## 🚀 Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (v18+)
- [Python](https://www.python.org/) (v3.9+)
- [FFmpeg](https://ffmpeg.org/download.html) (installed and added to PATH)

### Installation & Setup

#### 1. Clone the Repository
```bash
git clone https://github.com/kiranreddy58/AI_MUSIC_REMIX.git
cd AI_MUSIC_REMIX
```

#### 2. Backend Setup (Node.js)
```bash
cd backend
npm install
cp .env.example .env
npm run start
```

#### 3. Backend Setup (Python - Optional for Librosa features)
```bash
cd backend
pip install -r requirements.txt
python main.py
```

#### 4. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

## 📖 Usage

1. Open the frontend in your browser (usually `http://localhost:5173`).
2. Upload an audio file (MP3, WAV).
3. Select a **Mood** (e.g., Happy, Sad, Chill).
4. Adjust the **Intensity** slider.
5. Click **Remix** and wait for the magic to happen!
6. Download or listen to your new AI remix.

## 🗺️ Roadmap

- [ ] Real-time mood detection from text descriptions.
- [ ] Integration with more advanced AI models (Spleeter, Demucs).
- [ ] Multi-track remixing support.
- [ ] User accounts and saved remixes.

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---
Made with ❤️ by [Kiran Reddy](https://github.com/kiranreddy58)
