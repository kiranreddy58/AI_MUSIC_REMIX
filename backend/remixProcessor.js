import ffmpeg from 'fluent-ffmpeg';
import path from 'path';
import fs from 'fs';
import { v4 as uuidv4 } from 'uuid';

/**
 * Applies audio filters based on the selected mood.
 * @param {string} inputPath - Path to the original audio file.
 * @param {string} mood - The selected mood (happy, sad, chill, party).
 * @param {string} outputDir - Directory to save the remixed file.
 * @returns {Promise<string>} - Path to the remixed file.
 */
export const processRemix = (inputPath, mood, outputDir) => {
  return new Promise((resolve, reject) => {
    const outputFilename = `remix-${uuidv4()}.mp3`;
    const outputPath = path.join(outputDir, outputFilename);
    const moodLower = (mood || '').toLowerCase();

    let command = ffmpeg(inputPath);

    // Apply filters based on mood
    if (moodLower.includes('happy') || moodLower.includes('party')) {
      // Increase tempo and add brightness
      command = command.audioFilters('atempo=1.2', 'highpass=f=200');
    } else if (moodLower.includes('sad')) {
      // Slow down and soften
      command = command.audioFilters('atempo=0.8', 'lowpass=f=3000');
    } else if (moodLower.includes('chill')) {
      // Slightly slower, add reverb-like echo
      command = command.audioFilters('atempo=0.95', 'aecho=0.8:0.88:60:0.4');
    }

    command
      .on('error', (err) => {
        console.error('ffmpeg error:', err);
        reject(err);
      })
      .on('end', () => {
        resolve(outputPath);
      })
      .save(outputPath);
  });
};
