/*
  Local communication scoring implementation.
  Uses passage-response alignment, readability, and fluency to compute a score.
*/
const stopwords = new Set([
  'the', 'is', 'and', 'or', 'a', 'an', 'of', 'to', 'in', 'it', 'that', 'this',
  'for', 'with', 'on', 'as', 'by', 'from', 'are', 'was', 'were', 'be', 'have', 'has',
  'at', 'which', 'but', 'not', 'their', 'they', 'them', 'his', 'her', 'she', 'he', 'you', 'your'
]);

function normalizeWords(text) {
  return text
    .toLowerCase()
    .replace(/[\W_]+/g, ' ')
    .split(/\s+/)
    .filter(Boolean);
}

function keywordOverlap(passage, response) {
  const passageWords = normalizeWords(passage).filter((token) => !stopwords.has(token));
  const responseWords = new Set(normalizeWords(response));

  if (!passageWords.length) {
    return 0;
  }

  const matched = new Set(passageWords.filter((word) => responseWords.has(word)));
  return matched.size / new Set(passageWords).size;
}

function countSentences(text) {
  const matches = text.match(/[^.!?]+[.!?]?/g) || [];
  return matches.filter((sentence) => sentence.trim().length > 0).length;
}

function buildFeedback(score, overlap, fluency) {
  const suggestions = [];

  if (overlap < 0.35) {
    suggestions.push('Align your response more closely with the passage by referencing the main ideas.');
  }
  if (fluency < 0.6) {
    suggestions.push('Work on sentence flow and punctuation to make your response easier to follow.');
  }
  if (score >= 85) {
    suggestions.push('Great communication skills! Keep practicing concise and clear responses.');
  }
  if (suggestions.length === 0) {
    suggestions.push('Your response is strong overall. Continue practicing by summarizing passages in your own words.');
  }

  return suggestions;
}

function assessCommunication({ passage, responseText }) {
  const text = responseText.trim();
  const passageText = passage.trim();
  const wordCount = text ? normalizeWords(text).length : 0;
  const sentenceCount = countSentences(text);
  const averageWordsPerSentence = sentenceCount ? wordCount / sentenceCount : wordCount;
  const overlap = keywordOverlap(passageText, text);

  const clarityScore = Math.min(1, 0.5 + Math.max(0, 0.4 - Math.abs(averageWordsPerSentence - 15) / 30));
  const fluencyScore = Math.min(1, 0.6 + Math.max(0, (sentenceCount / Math.max(wordCount, 1)) * 6));
  const overlapScore = Math.min(1, overlap * 1.1);

  const score = Math.round(
    Math.min(100, overlapScore * 45 + clarityScore * 30 + fluencyScore * 25)
  );

  return {
    score,
    metrics: {
      wordCount,
      sentenceCount,
      averageWordsPerSentence: Number(averageWordsPerSentence.toFixed(1)),
      passageOverlap: Number(overlap.toFixed(2)),
      clarityScore: Number(clarityScore.toFixed(2)),
      fluencyScore: Number(fluencyScore.toFixed(2)),
    },
    feedback: buildFeedback(score, overlap, fluencyScore),
  };
}

module.exports = { assessCommunication };
