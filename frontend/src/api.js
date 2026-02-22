const API_URL = "http://localhost:8000";

export const uploadAudio = async (formData) => {
  const res = await fetch(`${API_URL}/api/upload`, {
    method: "POST",
    body: formData,
  });
  if (!res.ok) throw new Error("Upload failed");
  return res.json(); // { success, filename }
};

export const generateRemix = async ({ filename, mood, intensity = 1.0 }) => {
  // FastAPI expects form data for this endpoint as defined in main.py
  const formData = new FormData();
  formData.append("filename", filename);
  if (mood) formData.append("mood", mood);
  formData.append("intensity", intensity);

  const res = await fetch(`${API_URL}/api/remix`, {
    method: "POST",
    body: formData,
  });

  if (!res.ok) throw new Error("Remix generation failed");
  return res.json(); // { success, remixUrl, remixedFilename }
};

export const getFullAudioUrl = (remixUrl) => `${API_URL}${remixUrl}`;
