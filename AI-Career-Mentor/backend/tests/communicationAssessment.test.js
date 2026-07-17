const test = require('node:test');
const assert = require('node:assert/strict');
const { buildAssessment } = require('../src/utils/speechEvaluation');

test('buildAssessment supports configurable weights and produces rich communication metrics', () => {
  const assessment = buildAssessment({
    passage: 'Communication is the ability to convey information clearly and confidently.',
    transcript: 'Communication is the ability to convey information clearly and confidently.',
    durationSeconds: 12,
    pauseStats: {
      pauseCount: 1,
      totalSilenceSeconds: 0.4,
      longestPauseSeconds: 0.4,
      averagePauseSeconds: 0.4,
    },
    weights: {
      readingAccuracy: 0.4,
      pronunciation: 0.2,
      fluency: 0.1,
      confidence: 0.1,
      speakingSpeed: 0.1,
      fillerWords: 0.1,
      pauseQuality: 0.1,
    },
  });

  assert.ok(assessment.overallScore >= 0 && assessment.overallScore <= 100);
  assert.equal(assessment.communicationLevel, 'Excellent');
  assert.ok(assessment.metrics.grammarScore >= 0 && assessment.metrics.grammarScore <= 100);
  assert.ok(assessment.metrics.wer >= 0 && assessment.metrics.wer <= 1);
  assert.ok(assessment.metrics.cer >= 0 && assessment.metrics.cer <= 1);
  assert.ok(assessment.metrics.technicalVocabularyScore >= 0 && assessment.metrics.technicalVocabularyScore <= 100);
  assert.ok(Array.isArray(assessment.fillerWords));
  assert.ok(assessment.fillerWords.length >= 0);
  assert.ok(Array.isArray(assessment.wordAlignment));
  assert.ok(Array.isArray(assessment.strengths));
  assert.ok(Array.isArray(assessment.weaknesses));
  assert.ok(Array.isArray(assessment.suggestions));
});
