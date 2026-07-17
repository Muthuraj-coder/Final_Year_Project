/*
  Computes word-level alignment between the passage and the transcript.
*/
function normalizeWord(word) {
  return word.toLowerCase().replace(/[^a-z0-9']/g, '');
}

function tokenize(text, segments = []) {
  const tokens = text
    .split(/\s+/)
    .map((word) => ({
      original: word,
      normalized: normalizeWord(word),
      start: null,
      end: null,
    }))
    .filter((token) => token.normalized.length > 0);

  if (!segments.length) return tokens;

  const segmentWords = segments.flatMap((segment) => {
    const startTime = typeof segment.start === 'number' ? segment.start : 0;
    const endTime = typeof segment.end === 'number' ? segment.end : startTime;
    const segmentText = typeof segment.text === 'string' ? segment.text : '';
    const rawWords = segment.words && Array.isArray(segment.words) && segment.words.length > 0
      ? segment.words.map((wordObj) => ({
          text: wordObj.word || wordObj.text || '',
          start: wordObj.start ?? startTime,
          end: wordObj.end ?? endTime,
        }))
      : segmentText.split(/\s+/).map((word) => ({
          text: word,
          start: null,
          end: null,
        }));

    const wordCount = rawWords.length;
    const duration = Math.max(0, endTime - startTime);
    let cursor = startTime;
    const increment = wordCount && duration ? duration / wordCount : 0;

    return rawWords
      .map((wordData, index) => {
        const wordStart = wordData.start ?? (increment ? cursor : null);
        const wordEnd = wordData.end ?? (increment ? cursor + increment : null);
        if (increment && wordData.start == null) {
          cursor += increment;
        }
        return {
          original: wordData.text,
          normalized: normalizeWord(wordData.text),
          start: wordStart,
          end: wordEnd,
        };
      })
      .filter((token) => token.normalized.length > 0);
  });

  return segmentWords.length ? segmentWords : tokens;
}

function alignWords(passage, transcript, segments = []) {
  const source = tokenize(passage);
  const target = tokenize(transcript, segments);
  const alignment = [];

  let i = 0;
  let j = 0;

  while (i < source.length || j < target.length) {
    if (i < source.length && j < target.length) {
      if (source[i].normalized === target[j].normalized) {
        alignment.push({
          type: 'correct',
          text: target[j].original,
          start: target[j].start,
          end: target[j].end,
        });
        i += 1;
        j += 1;
        continue;
      }

      if (j + 1 < target.length && source[i].normalized === target[j + 1].normalized) {
        alignment.push({
          type: 'inserted',
          text: target[j].original,
          start: target[j].start,
          end: target[j].end,
        });
        j += 1;
        continue;
      }

      if (i + 1 < source.length && source[i + 1].normalized === target[j].normalized) {
        alignment.push({
          type: 'missing',
          text: source[i].original,
          start: source[i].start,
          end: source[i].end,
        });
        i += 1;
        continue;
      }

      alignment.push({
        type: 'substituted',
        text: target[j].original,
        expected: source[i].original,
        start: target[j].start,
        end: target[j].end,
      });
      i += 1;
      j += 1;
    } else if (i < source.length) {
      alignment.push({
        type: 'missing',
        text: source[i].original,
        start: source[i].start,
        end: source[i].end,
      });
      i += 1;
    } else if (j < target.length) {
      alignment.push({
        type: 'inserted',
        text: target[j].original,
        start: target[j].start,
        end: target[j].end,
      });
      j += 1;
    }
  }

  return alignment;
}

module.exports = { alignWords };
