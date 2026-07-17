/*
  Speech evaluation logic that compares transcript text to the original passage.
*/
const TECHNICAL_TERMS = [
  'ai',
  'machine learning',
  'deep learning',
  'react',
  'node.js',
  'mongodb',
  'java',
  'python',
  'cloud',
  'algorithms',
  'data structures',
  'postgresql',
  'docker',
  'kubernetes',
  'graphql',
  'api',
];

const FILLER_PATTERNS = [
  { word: 'um', regex: /\bum\b/gi },
  { word: 'uh', regex: /\buh\b/gi },
  { word: 'like', regex: /\blike\b/gi },
  { word: 'actually', regex: /\bactually\b/gi },
  { word: 'basically', regex: /\bbasically\b/gi },
  { word: 'you know', regex: /\byou know\b/gi },
  { word: 'sort of', regex: /\bsort of\b/gi },
  { word: 'kind of', regex: /\bkind of\b/gi },
];

function normalizeTokens(text) {
  return String(text || '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter(Boolean);
}

function normalizeChars(text) {
  return String(text || '')
    .toLowerCase()
    .replace(/\s+/g, '')
    .replace(/[^a-z0-9]/g, '');
}

function levenshteinDistance(source, target) {
  const rows = source.length + 1;
  const cols = target.length + 1;
  const matrix = Array.from({ length: rows }, () => Array(cols).fill(0));

  for (let i = 0; i < rows; i += 1) matrix[i][0] = i;
  for (let j = 0; j < cols; j += 1) matrix[0][j] = j;

  for (let i = 1; i < rows; i += 1) {
    for (let j = 1; j < cols; j += 1) {
      const cost = source[i - 1] === target[j - 1] ? 0 : 1;
      matrix[i][j] = Math.min(
        matrix[i - 1][j] + 1,
        matrix[i][j - 1] + 1,
        matrix[i - 1][j - 1] + cost
      );
    }
  }

  return matrix[source.length][target.length];
}

function computeCER(reference, hypothesis) {
  const source = normalizeChars(reference);
  const target = normalizeChars(hypothesis);
  if (!source.length) return 0;
  const distance = levenshteinDistance(source.split(''), target.split(''));
  return Number((distance / source.length).toFixed(3));
}

function computeWpm(transcript, durationSeconds) {
  const wordCount = normalizeTokens(transcript).length;
  if (durationSeconds <= 0) return 0;
  return Number(((wordCount / durationSeconds) * 60).toFixed(1));
}

function computeAlignment(reference, hypothesis) {
  const source = normalizeTokens(reference);
  const target = normalizeTokens(hypothesis);
  const m = source.length;
  const n = target.length;
  const dp = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));

  for (let i = 1; i <= m; i += 1) dp[i][0] = i;
  for (let j = 1; j <= n; j += 1) dp[0][j] = j;

  for (let i = 1; i <= m; i += 1) {
    for (let j = 1; j <= n; j += 1) {
      const cost = source[i - 1] === target[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + cost
      );
    }
  }

  const alignment = [];
  let i = m;
  let j = n;

  while (i > 0 || j > 0) {
    if (i > 0 && j > 0 && source[i - 1] === target[j - 1]) {
      alignment.unshift({ type: 'correct', reference: source[i - 1], hypothesis: target[j - 1] });
      i -= 1;
      j -= 1;
    } else if (j > 0 && (i === 0 || dp[i][j - 1] <= dp[i - 1][j] && dp[i][j - 1] <= dp[i - 1][j - 1] + 1)) {
      alignment.unshift({ type: 'inserted', reference: '', hypothesis: target[j - 1] });
      j -= 1;
    } else if (i > 0 && (j === 0 || dp[i - 1][j] < dp[i][j - 1] && dp[i - 1][j] <= dp[i - 1][j - 1] + 1)) {
      alignment.unshift({ type: 'missing', reference: source[i - 1], hypothesis: '' });
      i -= 1;
    } else {
      alignment.unshift({ type: 'incorrect', reference: source[i - 1], hypothesis: target[j - 1] });
      i -= 1;
      j -= 1;
    }
  }

  const substitutions = alignment.filter((item) => item.type === 'incorrect').length;
  const deletions = alignment.filter((item) => item.type === 'missing').length;
  const insertions = alignment.filter((item) => item.type === 'inserted').length;

  return {
    alignment,
    substitutions,
    deletions,
    insertions,
    correct: alignment.filter((item) => item.type === 'correct').length,
  };
}

function computeWER(reference, hypothesis) {
  const source = normalizeTokens(reference);
  if (!source.length) return 0;
  const { substitutions, deletions, insertions } = computeAlignment(reference, hypothesis);
  return Number(((substitutions + deletions + insertions) / source.length).toFixed(3));
}

function computeWordTimestamps(segments) {
  const timestamps = [];

  if (!Array.isArray(segments) || !segments.length) {
    return timestamps;
  }

  segments.forEach((segment) => {
    const words = Array.isArray(segment.words)
      ? segment.words
      : String(segment.text || '').split(/\s+/).map((word) => ({ word, start: segment.start, end: segment.end }));

    words.forEach((wordData) => {
      const text = typeof wordData.word === 'string' ? wordData.word : wordData.text || '';
      const start = typeof wordData.start === 'number' ? wordData.start : null;
      const end = typeof wordData.end === 'number' ? wordData.end : null;
      const normalized = text.toLowerCase().replace(/[^a-z0-9]/g, '');
      if (normalized) {
        timestamps.push({ text, normalized, start, end });
      }
    });
  });

  return timestamps.sort((a, b) => (a.start || 0) - (b.start || 0));
}

function computePauseQuality(audioStats, durationSeconds) {
  if (!audioStats) return 100;
  const { longestPauseSeconds = 0, pauseCount = 0, totalSilenceSeconds = 0 } = audioStats;
  const longPausePenalty = longestPauseSeconds > 1.5 ? 20 : 0;
  const pausePenalty = pauseCount > 4 ? 15 : 0;
  const durationPenalty = durationSeconds && totalSilenceSeconds > durationSeconds * 0.2 ? 10 : 0;
  return Math.max(0, Math.min(100, 100 - longPausePenalty - pausePenalty - durationPenalty));
}

function computePauseMetrics(wordTimestamps, audioStats, durationSeconds) {
  const pauseThreshold = 0.35;
  const list = [];

  for (let index = 1; index < wordTimestamps.length; index += 1) {
    const previous = wordTimestamps[index - 1];
    const current = wordTimestamps[index];
    if (previous.end != null && current.start != null) {
      const gap = Number((current.start - previous.end).toFixed(2));
      if (gap >= pauseThreshold) {
        list.push({ start: previous.end, end: current.start, duration: gap, previous: previous.text, next: current.text });
      }
    }
  }

  if (!list.length && audioStats) {
    const pauseQuality = computePauseQuality(audioStats, durationSeconds);
    return {
      pauseCount: audioStats.pauseCount || 0,
      totalSilenceSeconds: audioStats.totalSilenceSeconds || 0,
      longestPauseSeconds: audioStats.longestPauseSeconds || 0,
      averagePauseSeconds: audioStats.averagePauseSeconds || 0,
      longPauses: [],
      pauseQuality,
    };
  }

  const totalSilenceSeconds = Number(list.reduce((sum, pause) => sum + pause.duration, 0).toFixed(2));
  const longestPauseSeconds = list.length ? Number(Math.max(...list.map((pause) => pause.duration)).toFixed(2)) : 0;
  const averagePauseSeconds = list.length ? Number((totalSilenceSeconds / list.length).toFixed(2)) : 0;
  const pauseQuality = Math.max(
    0,
    Math.min(100, 100 - Math.min(30, list.length * 4 + longestPauseSeconds * 3) - (durationSeconds && totalSilenceSeconds > durationSeconds * 0.2 ? 10 : 0))
  );

  return {
    pauseCount: list.length,
    totalSilenceSeconds,
    longestPauseSeconds,
    averagePauseSeconds,
    longPauses: list.filter((pause) => pause.duration >= 1.0),
    pauseQuality,
  };
}

function computeFillerTimeline(transcript) {
  const normalizedTranscript = transcript.toLowerCase();
  const entries = [];

  FILLER_PATTERNS.forEach(({ word, regex }) => {
    const matches = [...normalizedTranscript.matchAll(regex)];
    if (!matches.length) return;
    entries.push({ word, count: matches.length, positions: matches.map((match) => match.index) });
  });

  return entries;
}

function computeTechnicalVocabulary(transcript) {
  const normalized = transcript.toLowerCase();
  const found = TECHNICAL_TERMS.filter((term) => new RegExp(`\\b${term.replace(/[-/\\^$*+?.()|[\]{}]/g, '\\$&')}\\b`, 'i').test(normalized));
  return { score: Math.round(Math.min(100, (found.length / TECHNICAL_TERMS.length) * 100 + found.length * 4)), terms: Array.from(new Set(found)) };
}

function computeSentenceQuality(transcript) {
  const sentences = transcript.match(/[^.!?]+[.!?]?/g) || [];
  const completed = sentences.filter((sentence) => /[.!?]$/.test(sentence.trim())).length;
  const averageLength = sentences.length ? sentences.reduce((sum, s) => sum + normalizeTokens(s).length, 0) / sentences.length : 0;
  let quality = 100;
  quality -= (sentences.length - completed) * 10;
  quality -= Math.max(0, averageLength - 20) * 1.5;
  return Math.max(0, Math.min(100, Number(quality.toFixed(0))));
}

function computeRepeatedWords(transcript) {
  const tokens = normalizeTokens(transcript).filter((token) => token.length > 3);
  const frequency = tokens.reduce((counts, token) => {
    counts[token] = (counts[token] || 0) + 1;
    return counts;
  }, {});
  return Object.entries(frequency)
    .filter(([, count]) => count > 1)
    .sort((a, b) => b[1] - a[1])
    .map(([word, count]) => ({ word, count }));
}

function computeGrammarAnalysis(transcript, fillerCount) {
  const sentenceQuality = computeSentenceQuality(transcript);
  const repeatedWords = computeRepeatedWords(transcript);
  const incompleteSentences = (transcript.match(/[^.!?]+$/g) || []).length;
  const grammarScore = Math.max(0, Math.min(100, sentenceQuality - repeatedWords.length * 6 - fillerCount * 3));
  return { grammarScore, sentenceQuality, repeatedWords, incompleteSentences };
}

function computeConfidenceScore({ pauseScore, readingAccuracy, speakingSpeed, fillerCount, grammarScore }) {
  const speedScore = Math.max(0, Math.min(100, 100 - Math.abs(140 - speakingSpeed) * 0.8));
  const fillerScore = Math.max(0, 100 - fillerCount * 8);
  return Math.round(
    readingAccuracy * 0.25 +
      speedScore * 0.2 +
      pauseScore * 0.2 +
      fillerScore * 0.2 +
      grammarScore * 0.15
  );
}

function computeReadingSpeedCategory(wpm) {
  if (wpm < 100) return 'Very Slow';
  if (wpm < 120) return 'Slow';
  if (wpm <= 150) return 'Normal';
  if (wpm <= 180) return 'Fast';
  return 'Very Fast';
}

function computeFluencyScore(wpm, grammarScore) {
  const speedFactor = wpm <= 160 ? 1 : Math.max(0, 1 - (wpm - 160) * 0.01);
  return Math.round(Math.max(0, Math.min(100, grammarScore * 0.55 + wpm * 0.3 * speedFactor)));
}

function buildAssessment({ passage, transcript, segments, durationSeconds, pauseStats, weights }) {
  const fillerData = computeFillerTimeline(transcript);
  const fillerCount = fillerData.reduce((sum, entry) => sum + entry.count, 0);
  const wordTimestamps = computeWordTimestamps(segments);
  const pauseMetrics = computePauseMetrics(wordTimestamps, pauseStats, durationSeconds);
  const grammarData = computeGrammarAnalysis(transcript, fillerCount);
  const technicalData = computeTechnicalVocabulary(transcript);
  const alignmentData = computeAlignment(passage, transcript);
  const wer = computeWER(passage, transcript);
  const cer = computeCER(passage, transcript);
  const readingAccuracy = Math.round(Math.max(0, 100 - wer * 100));
  const wpm = computeWpm(transcript, durationSeconds);
  const speedCategoryLabel = computeReadingSpeedCategory(wpm);
  const speakingSpeed = Math.round(wpm);
  const pauseQuality = pauseMetrics.pauseQuality;
  const pronunciationScore = Math.round(Math.max(0, Math.min(100, readingAccuracy - fillerCount * 5)));
  const fluencyScore = computeFluencyScore(wpm, grammarData.grammarScore);
  const confidenceScore = computeConfidenceScore({
    pauseScore: pauseQuality,
    readingAccuracy,
    speakingSpeed,
    fillerCount,
    grammarScore: grammarData.grammarScore,
  });
  const fillerFrequency = Number((fillerCount / Math.max(normalizeTokens(transcript).length, 1)).toFixed(3));

  const normalizedWeights = {
    readingAccuracy: 0.27,
    confidence: 0.15,
    grammar: 0.12,
    pauseQuality: 0.1,
    speakingSpeed: 0.1,
    technicalVocabulary: 0.1,
    fillerWords: 0.06,
    fluency: 0.1,
    pronunciation: 0.1,
    ...(weights || {}),
  };

  const overallScore = Math.round(
    readingAccuracy * normalizedWeights.readingAccuracy +
      confidenceScore * normalizedWeights.confidence +
      grammarData.grammarScore * normalizedWeights.grammar +
      pauseQuality * normalizedWeights.pauseQuality +
      Math.min(100, speakingSpeed) * normalizedWeights.speakingSpeed +
      technicalData.score * normalizedWeights.technicalVocabulary +
      Math.max(0, 100 - fillerCount * 8) * normalizedWeights.fillerWords +
      fluencyScore * normalizedWeights.fluency +
      pronunciationScore * normalizedWeights.pronunciation
  );

  const communicationLevel = overallScore >= 85
    ? 'Excellent'
    : overallScore >= 70
      ? 'Advanced'
      : overallScore >= 55
        ? 'Intermediate'
        : overallScore >= 40
          ? 'Developing'
          : 'Needs Improvement';

  const missingWords = alignmentData.alignment.filter((item) => item.type === 'missing').map((item) => item.reference);
  const incorrectWords = alignmentData.alignment.filter((item) => item.type === 'incorrect').map((item) => ({ expected: item.reference, actual: item.hypothesis }));
  const extraWords = alignmentData.alignment.filter((item) => item.type === 'inserted').map((item) => item.hypothesis);

  const strengths = [];
  const weaknesses = [];
  const suggestions = [];

  if (readingAccuracy >= 85) strengths.push('High reading accuracy.');
  else weaknesses.push('Reading accuracy needs improvement.');

  if (confidenceScore >= 75) strengths.push('Strong confidence score.');
  else weaknesses.push('Confidence can be improved by reducing pauses and filler words.');

  if (grammarData.grammarScore >= 75) strengths.push('Good grammar structure.');
  else weaknesses.push('Grammar and sentence quality need refinement.');

  if (technicalData.score >= 50) strengths.push('Relevant technical vocabulary used.');
  else weaknesses.push('Add clearer technical terminology when appropriate.');

  if (fillerCount <= 2) strengths.push('Minimal filler words used.');
  else weaknesses.push('Reduce filler words like "um", "uh", and "like".');

  if (pauseQuality >= 70) strengths.push('Pauses are well controlled.');
  else weaknesses.push('Long or frequent pauses disrupt rhythm.');

  if (readingAccuracy < 85) suggestions.push('Review the passage and focus on matching key terms accurately.');
  if (confidenceScore < 75) suggestions.push('Practice with calmer pacing to boost confidence.');
  if (grammarData.grammarScore < 75) suggestions.push('Use complete sentences and stronger punctuation for clarity.');
  if (fillerCount > 2) suggestions.push('Pause silently instead of using filler words.');
  if (technicalData.score < 60) suggestions.push('Incorporate relevant technical vocabulary where appropriate.');

  return {
    overallScore: Math.max(0, Math.min(100, overallScore)),
    score: Math.max(0, Math.min(100, overallScore)),
    communicationLevel,
    grammarScore: grammarData.grammarScore,
    confidenceScore,
    metrics: {
      readingAccuracy,
      wer,
      cer,
      wpm,
      speedCategory: speedCategoryLabel,
      speakingSpeed,
      pauseQuality,
      pauseCount: pauseMetrics.pauseCount,
      averagePauseSeconds: pauseMetrics.averagePauseSeconds,
      longestPauseSeconds: pauseMetrics.longestPauseSeconds,
      totalSilenceSeconds: pauseMetrics.totalSilenceSeconds,
      fillerWords: fillerCount,
      fillerFrequency,
      grammarScore: grammarData.grammarScore,
      sentenceQuality: grammarData.sentenceQuality,
      repeatedWords: grammarData.repeatedWords,
      incompleteSentences: grammarData.incompleteSentences,
      technicalVocabularyScore: technicalData.score,
      technicalTerms: technicalData.terms,
      pronunciationScore,
      fluencyScore,
      confidenceScore,
      confidence: confidenceScore,
      pronunciation: pronunciationScore,
      fluency: fluencyScore,
    },
    missingWords,
    extraWords,
    incorrectWords,
    fillerWords: fillerData,
    wordAlignment: alignmentData.alignment,
    pauseDetails: pauseMetrics.longPauses,
    grammarDetails: {
      sentenceQuality: grammarData.sentenceQuality,
      repeatedWords: grammarData.repeatedWords,
      incompleteSentences: grammarData.incompleteSentences,
    },
    strengths,
    weaknesses,
    suggestions,
  };
}

module.exports = { buildAssessment };
