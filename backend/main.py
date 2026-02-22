from fastapi import FastAPI, UploadFile, File, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
import uuid
import os
import shutil
from processor import process_remix

app = FastAPI()

# Enable CORS for frontend communication
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, specify the frontend URL
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Ensure uploads directory exists
UPLOAD_DIR = "uploads"
if not os.path.exists(UPLOAD_DIR):
    os.makedirs(UPLOAD_DIR)

# Serve the uploads directory statically
app.mount("/uploads", StaticFiles(directory=UPLOAD_DIR), name="uploads")

@app.get("/")
def read_root():
    return {"message": "🎵 AI Music Backend (FastAPI + Librosa) is running!"}

@app.post("/api/upload")
async def upload_audio(file: UploadFile = File(...)):
    if not file.content_type.startswith("audio/"):
        raise HTTPException(status_code=400, detail="File must be an audio track.")
    
    file_extension = os.path.splitext(file.filename)[1]
    unique_filename = f"{uuid.uuid4()}{file_extension}"
    file_path = os.path.join(UPLOAD_DIR, unique_filename)
    
    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)
        
    return {"success": True, "filename": unique_filename}

@app.post("/api/remix")
async def remix_audio(
    filename: str = Form(...), 
    mood: str = Form(None), 
    intensity: float = Form(1.0)
):
    print(f"Received Remix Request: File={filename}, Mood={mood}, Intensity={intensity}")
    input_path = os.path.join(UPLOAD_DIR, filename)
    
    if not os.path.exists(input_path):
        raise HTTPException(status_code=404, detail="Original file not found.")
    
    try:
        # v2.0 improvement: Save as .wav for better quality during processing
        remixed_filename = f"remix-{uuid.uuid4()}.wav"
        output_path = os.path.join(UPLOAD_DIR, remixed_filename)
        
        # Process the audio with intensity support
        process_remix(input_path, mood, output_path, intensity=intensity)
        
        # Cleanup original file
        if os.path.exists(input_path):
            os.remove(input_path)
            
        return {
            "success": True,
            "remixUrl": f"/uploads/{remixed_filename}",
            "remixedFilename": remixed_filename
        }
    except Exception as e:
        print(f"Error during remix: {e}")
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
