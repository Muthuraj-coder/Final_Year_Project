/*
  Communication assessment API routes.
  Receives audio recordings, transcribes them, evaluates speech, and persists results.
*/
const express = require('express');
const multer = require('multer');
const fs = require('fs');
const path = require('path');
const Joi = require('joi');
const { OpenAI } = require('openai');
const CommunicationAssessment = require('../models/CommunicationAssessment');
const { buildAssessment } = require('../utils/speechEvaluation');
const { analyzeAudioFile } = require('../utils/audioAnalysis');

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage() });

const passageSchema = Joi.object({
  passage: Joi.string().trim().min(20).required(),
});

const groqApiKey = process.env.GROQ_API_KEY || process.env.OPENAI_API_KEY;
const geminiApiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY;
const groqClient = groqApiKey
  ? new OpenAI({
      apiKey: groqApiKey,
      baseURL: 'https://api.groq.com/openai/v1',
    })
  : null;

function parseWeights(rawWeights) {
  if (!rawWeights) return null;
  if (typeof rawWeights === 'string') {
    try {
      return JSON.parse(rawWeights);
    } catch (error) {
      return null;
    }
  }
  if (typeof rawWeights === 'object') {
    return rawWeights;
  }
  return null;
}

function validateAudioFile(file) {
  if (!file || !file.buffer) {
    throw new Error('Audio file is required.');
  }

  const maxBytes = Number(process.env.MAX_AUDIO_SIZE_BYTES || 5 * 1024 * 1024);
  if (file.size > maxBytes) {
    throw new Error(`Audio file exceeds the ${Math.round(maxBytes / (1024 * 1024))}MB limit.`);
  }

  const acceptedMimeTypes = ['audio/webm', 'audio/webm;codecs=opus', 'audio/ogg', 'audio/wav'];
  const extension = file.originalname?.toLowerCase() || '';
  if (!acceptedMimeTypes.includes(file.mimetype) && !extension.endsWith('.webm') && !extension.endsWith('.wav')) {
    throw new Error('Only webm audio recordings are supported.');
  }
}

async function transcribeAudio(filePath) {
  if (!groqClient) {
    throw new Error('Groq API key is not configured.');
  }

  const readStream = fs.createReadStream(filePath);
  const response = await groqClient.audio.transcriptions.create({
    file: readStream,
    model: 'whisper-large-v3',
    response_format: 'verbose_json',
  });

  const transcript = response.text || response.transcription || '';
  const segments = Array.isArray(response.segments) ? response.segments : [];
  const wordTimestamps = (segments || []).flatMap((segment) => {
    const words = Array.isArray(segment.words) ? segment.words : [];
    return words.map((word) => ({
      word: word.word || word.text || '',
      start: typeof word.start === 'number' ? word.start : null,
      end: typeof word.end === 'number' ? word.end : null,
    }));
  });

  return {
    transcript,
    segments,
    wordTimestamps,
    language: response.language || 'unknown',
    durationSeconds: Number(response.duration) || 0,
  };
}

async function generateGeminiFeedback({ transcript, metrics }) {
  if (!geminiApiKey) {
    return {
      professionalFeedback: 'Your communication profile is strong. Keep practicing clarity, pacing, and calm pauses to build confidence.',
      strengths: ['Clear delivery can be reinforced with deliberate pacing.', 'Your structure is easy to follow.'],
      weaknesses: ['Reducing filler words can make your delivery more polished.'],
      personalizedSuggestions: ['Practice a slower, more intentional delivery.', 'Record and review one short response each day.'],
      interviewReadiness: 'Moderate',
      communicationSummary: 'A solid start with room to improve delivery consistency.',
      confidenceSummary: 'Your confidence is developing, and steady practice will strengthen it.',
      professionalImprovementPlan: ['Focus on concise phrasing.', 'Maintain a calmer, more deliberate pace.'],
      practiceRecommendations: ['Read aloud for 5 minutes daily.', 'Record a mock answer and review the pacing.'],
    };
  }

  const prompt = `You are a professional communication coach. Analyze only the transcript and metrics below. Return valid JSON with the following fields: professionalFeedback, strengths, weaknesses, personalizedSuggestions, interviewReadiness, communicationSummary, confidenceSummary, professionalImprovementPlan, practiceRecommendations. Transcript: ${transcript}. Metrics: ${JSON.stringify(metrics)}`;

  const payload = {
    contents: [{ parts: [{ text: prompt }] }],
  };

  try {
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${geminiApiKey}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      throw new Error(`Gemini request failed with status ${response.status}`);
    }

    const result = await response.json();
    const rawText = result?.candidates?.[0]?.content?.parts?.[0]?.text || '{}';
    const match = rawText.match(/\{[\s\S]*\}/);
    const parsed = match ? JSON.parse(match[0]) : JSON.parse(rawText);

    return {
      professionalFeedback: parsed.professionalFeedback || 'You are building solid communication habits.',
      strengths: parsed.strengths || [],
      weaknesses: parsed.weaknesses || [],
      personalizedSuggestions: parsed.personalizedSuggestions || [],
      interviewReadiness: parsed.interviewReadiness || 'Moderate',
      communicationSummary: parsed.communicationSummary || 'Clear and improving.',
      confidenceSummary: parsed.confidenceSummary || 'Steady progress.',
      professionalImprovementPlan: parsed.professionalImprovementPlan || [],
      practiceRecommendations: parsed.practiceRecommendations || [],
    };
  } catch (error) {
    console.warn('Gemini feedback generation failed, using fallback.', error);
    return {
      professionalFeedback: 'Your communication profile is strong. Keep practicing clarity, pacing, and calm pauses to build confidence.',
      strengths: ['Clear delivery can be reinforced with deliberate pacing.'],
      weaknesses: ['Reducing filler words can make your delivery more polished.'],
      personalizedSuggestions: ['Practice a slower, more intentional delivery.', 'Record and review one short response each day.'],
      interviewReadiness: 'Moderate',
      communicationSummary: 'A solid start with room to improve delivery consistency.',
      confidenceSummary: 'Your confidence is developing, and steady practice will strengthen it.',
      professionalImprovementPlan: ['Focus on concise phrasing.', 'Maintain a calmer, more deliberate pace.'],
      practiceRecommendations: ['Read aloud for 5 minutes daily.', 'Record a mock answer and review the pacing.'],
    };
  }
}

router.post('/assess', upload.single('audio'), async (req, res) => {
  const { passage, durationSeconds, weights } = req.body;
  const validation = passageSchema.validate({ passage });
  if (validation.error) {
    return res.status(400).json({
      success: false,
      message: validation.error.details[0].message,
    });
  }

  try {
    validateAudioFile(req.file);
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message });
  }

  try {
    const filename = `assessment-${Date.now()}.webm`;
    const tempPath = path.join(__dirname, '..', '..', 'uploads', filename);
    await fs.promises.writeFile(tempPath, req.file.buffer);

    const transcription = await transcribeAudio(tempPath);
    const audioAnalysis = await analyzeAudioFile(tempPath);
    const duration = Number(durationSeconds) || Number(transcription.durationSeconds) || audioAnalysis.durationSeconds || 60;
    const parsedWeights = parseWeights(weights);

    const assessment = buildAssessment({
      passage,
      transcript: transcription.transcript,
      segments: transcription.segments,
      durationSeconds: duration,
      pauseStats: audioAnalysis.pauseStats,
      weights: parsedWeights,
    });

    const feedback = await generateGeminiFeedback({
      transcript: transcription.transcript,
      metrics: {
        ...assessment.metrics,
        overallScore: assessment.overallScore,
        communicationLevel: assessment.communicationLevel,
      },
    });

    const fillerWordList = assessment.fillerWords.map((entry) => entry.word);
    const incorrectHighlights = assessment.incorrectWords.map((entry) => {
      if (typeof entry === 'string') return entry;
      return `${entry.actual || ''}${entry.expected ? ` (expected: ${entry.expected})` : ''}`.trim();
    });
    const highlights = {
      incorrectWords: incorrectHighlights,
      fillerWords: fillerWordList,
      pauses: [`Total silence: ${assessment.metrics.totalSilenceSeconds}s`, `Longest pause: ${assessment.metrics.longestPauseSeconds}s`],
    };

    const alignmentForSave = assessment.wordAlignment.map((item) => {
      const base = { type: item.type };
      if (item.type === 'correct') {
        return { ...base, text: item.hypothesis || item.reference, expected: item.reference, reference: item.reference, hypothesis: item.hypothesis };
      }
      if (item.type === 'incorrect') {
        return { ...base, text: item.hypothesis, expected: item.reference, reference: item.reference, hypothesis: item.hypothesis };
      }
      if (item.type === 'missing') {
        return { ...base, text: item.reference, reference: item.reference, hypothesis: '' };
      }
      return { ...base, text: item.hypothesis, reference: '', hypothesis: item.hypothesis };
    });

    let saved = null;
    try {
      saved = await CommunicationAssessment.create({
        passage,
        transcript: transcription.transcript,
        score: assessment.score,
        overallScore: assessment.overallScore,
        communicationLevel: assessment.communicationLevel,
        metrics: assessment.metrics,
        alignment: alignmentForSave,
        fillerWordList,
        highlights,
        strengths: assessment.strengths,
        weaknesses: assessment.weaknesses,
        suggestions: assessment.suggestions,
        feedback,
        transcriptMeta: {
          language: transcription.language,
          durationSeconds: duration,
          wordTimestamps: transcription.wordTimestamps,
          segments: transcription.segments,
        },
        durationSeconds: duration,
      });
    } catch (dbError) {
      console.warn('Communication assessment persistence skipped:', dbError);
    }

    await fs.promises.unlink(tempPath).catch(() => null);

    return res.json({
      success: true,
      result: {
        ...assessment,
        transcript: transcription.transcript,
        alignment: assessment.wordAlignment,
        fillerWordList,
        feedback,
        transcriptMeta: {
          language: transcription.language,
          durationSeconds: duration,
          wordTimestamps: transcription.wordTimestamps,
          segments: transcription.segments,
        },
        savedId: saved?._id || null,
      },
    });
  } catch (error) {
    console.error('Communication assessment error:', error);
    const message = error.message || 'Unable to assess communication at this time.';
    return res.status(500).json({
      success: false,
      message,
    });
  }
});

router.get('/health', async (req, res) => {
  try {
    return res.json({ success: true, status: 'ok', timestamp: new Date().toISOString() });
  } catch (error) {
    console.error('Health check error:', error);
    return res.status(500).json({ success: false, status: 'unhealthy', message: 'Health check failed.' });
  }
});

router.get('/history', async (req, res) => {
  try {
    const assessments = await CommunicationAssessment.find().sort({ createdAt: -1 }).lean();
    return res.json({ success: true, assessments });
  } catch (error) {
    console.error('Assessment history error:', error);
    return res.status(500).json({ success: false, message: 'Unable to load assessment history.' });
  }
});

router.get('/analytics', async (req, res) => {
  try {
    const assessments = await CommunicationAssessment.find().lean();
    const total = assessments.length;
    const averageScore = total ? assessments.reduce((sum, item) => sum + (item.score || item.overallScore || 0), 0) / total : 0;
    const bestScore = total ? Math.max(...assessments.map((item) => item.score || item.overallScore || 0)) : 0;
    const averageWpm = total ? assessments.reduce((sum, item) => sum + (item.metrics?.wpm || 0), 0) / total : 0;
    const averageFluency = total ? assessments.reduce((sum, item) => sum + (item.metrics?.fluency || 0), 0) / total : 0;
    const averagePronunciation = total ? assessments.reduce((sum, item) => sum + (item.metrics?.pronunciation || 0), 0) / total : 0;
    const trend = assessments
      .slice()
      .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt))
      .map((item) => ({ date: item.createdAt.toISOString().slice(0, 10), score: item.score || item.overallScore || 0 }));

    return res.json({
      success: true,
      analytics: {
        totalAssessments: total,
        averageScore: Number(averageScore.toFixed(1)),
        bestScore,
        averageWpm: Number(averageWpm.toFixed(1)),
        averageFluency: Number(averageFluency.toFixed(1)),
        averagePronunciation: Number(averagePronunciation.toFixed(1)),
        trend,
        recentActivity: assessments.slice(0, 5).map((item) => ({
          id: item._id,
          createdAt: item.createdAt,
          score: item.score || item.overallScore || 0,
          wpm: item.metrics?.wpm || 0,
          readingAccuracy: item.metrics?.readingAccuracy || 0,
        })),
      },
    });
  } catch (error) {
    console.error('Analytics error:', error);
    return res.status(500).json({ success: false, message: 'Unable to calculate analytics.' });
  }
});

router.delete('/history/:id', async (req, res) => {
  try {
    await CommunicationAssessment.findByIdAndDelete(req.params.id);
    return res.json({ success: true });
  } catch (error) {
    console.error('Delete assessment error:', error);
    return res.status(500).json({ success: false, message: 'Unable to delete assessment.' });
  }
});

module.exports = router;
