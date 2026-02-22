import librosa
import numpy as np
import soundfile as sf
import os

def detect_mood_params(text: str):
    """
    Enhanced keyword detection for mood parameters.
    """
    text = text.lower().strip()
    if not text:
        return 1.1, 1 # Default slight boost if intensity is used without text
        
    if any(word in text for word in ["run", "workout", "energetic", "fast", "party", "happy", "upbeat", "dance"]):
        return 1.25, 3
    if any(word in text for word in ["sleep", "slow", "sad", "unhappy", "cry", "depressed", "lofi"]):
        return 0.75, -3
    if any(word in text for word in ["relax", "study", "chill", "soft", "meditate", "calm"]):
        return 0.9, -1
    return 1.1, 1  # Moderate default

def process_remix(input_path, mood_text, output_path, intensity=1.0):
    # 1. Load the audio file
    y, sr = librosa.load(input_path, sr=None)
    
    # 2. Extract base parameters
    rate, steps = detect_mood_params(mood_text)
    
    # Apply intensity: 1.0 is full effect, 0.5 is half, etc.
    # We use 1.0 as the neutral baseline
    final_rate = 1.0 + (rate - 1.0) * float(intensity)
    final_steps = int(steps * float(intensity))
    
    print(f"Applying: Rate={final_rate}, Steps={final_steps} (Intensity: {intensity})")
    
    # 3. Apply Transformations
    # Use librosa.effects.time_stretch(y, rate=rate)
    if final_rate != 1.0:
        y = librosa.effects.time_stretch(y, rate=final_rate)
    
    if final_steps != 0:
        y = librosa.effects.pitch_shift(y, sr=sr, n_steps=final_steps)
    
    # 4. Save the remixed file
    sf.write(output_path, y, sr)
    print(f"File processed and saved to {output_path}")

# Note: In a production environment, you might use a background task for longer files.
