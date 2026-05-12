const API_URL = "";

export const uploadAudio = async (formData) => {
  const res = await fetch(`${API_URL}/api/upload`, {
    method: "POST",
    body: formData,
  });
  if (!res.ok) throw new Error("Upload failed");
  return res.json(); // { success, filename }
};

export const generateRemix = async ({ filename, mood, intensity = 1.0 }) => {
  // Node.js backend expects JSON
  const res = await fetch(`${API_URL}/api/remix`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ filename, mood, intensity }),
  });

  if (!res.ok) throw new Error("Remix generation failed");
  return res.json(); // { success, remixUrl, remixedFilename }
};

export const getFullAudioUrl = (remixUrl) => `${API_URL}${remixUrl}`;
