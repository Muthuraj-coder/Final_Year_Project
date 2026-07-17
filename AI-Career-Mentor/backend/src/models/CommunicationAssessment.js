/*
  Mongoose schema for communication assessment results.
*/
const mongoose = require('mongoose');

const assessmentSchema = new mongoose.Schema(
  {
    passage: { type: String, required: true },
    transcript: { type: String, required: true },
    score: { type: Number, required: true },
    overallScore: { type: Number, default: 0 },
    communicationLevel: { type: String, default: 'Developing' },
    metrics: {
      readingAccuracy: { type: Number, required: true },
      wer: { type: Number, required: true },
      cer: { type: Number, required: true },
      wpm: { type: Number, required: true },
      speedCategory: { type: String, required: true },
      speakingSpeed: { type: Number, required: true },
      pauseQuality: { type: Number, required: true },
      pauseCount: { type: Number, required: true },
      longestPauseSeconds: { type: Number, required: true },
      averagePauseSeconds: { type: Number, required: true },
      totalSilenceSeconds: { type: Number, required: true },
      fillerWords: { type: Number, required: true },
      fillerFrequency: { type: Number, required: true },
      grammarScore: { type: Number, required: true },
      sentenceQuality: { type: Number, required: true },
      repeatedWords: { type: Array, default: [] },
      incompleteSentences: { type: Number, required: true },
      technicalVocabularyScore: { type: Number, required: true },
      technicalTerms: { type: [String], default: [] },
      pronunciationScore: { type: Number, required: true },
      fluencyScore: { type: Number, required: true },
      confidenceScore: { type: Number, required: true },
      confidence: { type: Number, required: true },
      pronunciation: { type: Number, required: true },
      fluency: { type: Number, required: true },
    },
    alignment: [
      {
        type: { type: String, required: true },
        text: { type: String, required: true },
        expected: { type: String },
        reference: { type: String },
        hypothesis: { type: String },
      },
    ],
    fillerWordList: [String],
    highlights: {
      incorrectWords: [String],
      fillerWords: [String],
      pauses: [String],
    },
    strengths: [String],
    weaknesses: [String],
    suggestions: [String],
    feedback: {
      professionalFeedback: String,
      strengths: [String],
      weaknesses: [String],
      personalizedSuggestions: [String],
      interviewReadiness: String,
      communicationSummary: String,
      confidenceSummary: String,
      professionalImprovementPlan: [String],
      practiceRecommendations: [String],
    },
    transcriptMeta: {
      language: String,
      durationSeconds: Number,
      wordTimestamps: [{ word: String, start: Number, end: Number }],
      segments: [{}],
    },
    durationSeconds: { type: Number, required: true },
    createdAt: { type: Date, default: Date.now },
  },
  { collection: 'communication_assessments' }
);

module.exports = mongoose.model('CommunicationAssessment', assessmentSchema);
