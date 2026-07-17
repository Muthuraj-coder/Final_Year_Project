/*
  Audio processing utilities for pause detection and silence analysis.
*/
const fs = require('fs');
const path = require('path');
const ffmpeg = require('fluent-ffmpeg');
const ffmpegPath = require('ffmpeg-static');
const wav = require('wav-decoder');

ffmpeg.setFfmpegPath(ffmpegPath);

async function convertWebmToWav(inputPath, outputPath) {
  return new Promise((resolve, reject) => {
    ffmpeg(inputPath)
      .outputOptions(['-ac', '1', '-ar', '16000', '-f', 'wav'])
      .save(outputPath)
      .on('end', resolve)
      .on('error', reject);
  });
}

async function decodeWav(filePath) {
  const buffer = await fs.promises.readFile(filePath);
  return wav.decode(buffer);
}

function computeRms(values) {
  if (!values.length) return 0;
  const sum = values.reduce((acc, sample) => acc + sample * sample, 0);
  return Math.sqrt(sum / values.length);
}

function analyzeSilenceFromSamples(samples, sampleRate) {
  const frameSize = Math.max(256, Math.round(sampleRate * 0.02));
  const frameDuration = frameSize / sampleRate;
  const frames = [];

  for (let offset = 0; offset < samples.length; offset += frameSize) {
    const slice = samples.subarray(offset, Math.min(offset + frameSize, samples.length));
    frames.push(computeRms(slice));
  }

  const threshold = Math.max(0.01, Math.min(0.03, Math.max(...frames) * 0.2));
  const silentFrames = frames.map((rms) => rms <= threshold);
  const pauses = [];
  let currentPause = 0;

  for (const isSilent of silentFrames) {
    if (isSilent) {
      currentPause += frameDuration;
    } else if (currentPause > 0) {
      pauses.push(currentPause);
      currentPause = 0;
    }
  }

  if (currentPause > 0) {
    pauses.push(currentPause);
  }

  const pauseCount = pauses.length;
  const totalSilence = pauses.reduce((sum, duration) => sum + duration, 0);
  const longestPause = pauses.length ? Math.max(...pauses) : 0;
  const averagePause = pauses.length ? totalSilence / pauses.length : 0;

  return {
    pauseCount,
    totalSilenceSeconds: Number(totalSilence.toFixed(2)),
    longestPauseSeconds: Number(longestPause.toFixed(2)),
    averagePauseSeconds: Number(averagePause.toFixed(2)),
  };
}

async function analyzeAudioFile(inputPath) {
  const outputPath = inputPath.replace(/\.[^.]+$/, '.wav');
  await convertWebmToWav(inputPath, outputPath);

  try {
    const audio = await decodeWav(outputPath);
    const samples = audio.channelData[0];
    const durationSeconds = Number((samples.length / audio.sampleRate).toFixed(2));
    const pauseStats = analyzeSilenceFromSamples(samples, audio.sampleRate);
    return { durationSeconds, pauseStats };
  } finally {
    await fs.promises.unlink(outputPath).catch(() => null);
  }
}

module.exports = { analyzeAudioFile };
