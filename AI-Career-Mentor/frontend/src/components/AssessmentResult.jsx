import AlignmentLegend from './AlignmentLegend';
import ScoreRing from './ScoreRing';

function ScoreBadge({ label, value, color, suffix }) {
  return (
    <div className="rounded-3xl bg-slate-950/90 p-5 text-center shadow-md shadow-slate-950/10">
      <div className="text-sm font-medium uppercase tracking-[0.22em] text-slate-500">{label}</div>
      <div className="mt-3 flex items-center justify-center gap-3">
        <div className={`flex h-16 w-16 items-center justify-center rounded-full border-4 ${color} text-xl font-semibold text-slate-100`}>
          {value}
          {suffix && <span className="text-xs text-slate-400">{suffix}</span>}
        </div>
        <div className="text-left">
          {suffix ? <div className="text-sm text-slate-400">Value</div> : <div className="text-sm text-slate-400">Score</div>}
          <div className="text-lg font-semibold text-slate-100">{suffix ? value : `${value} / 100`}</div>
        </div>
      </div>
    </div>
  );
}

function MetricCard({ label, value, description }) {
  return (
    <div className="rounded-3xl bg-slate-950/90 p-6 text-center text-slate-100">
      <div className="text-sm uppercase tracking-[0.24em] text-slate-500">{label}</div>
      <div className="mt-4 text-3xl font-semibold">{value}</div>
      {description && <p className="mt-2 text-sm text-slate-400">{description}</p>}
    </div>
  );
}

function AssessmentResult({ result }) {
  const renderAlignment = () => {
    if (!result.alignment || result.alignment.length === 0) {
      return <p className="text-slate-500">Alignment not available.</p>;
    }

    return result.alignment.map((item, index) => {
      if (item.type === 'correct') {
        return (
          <span key={index} className="rounded-md bg-emerald-500/10 px-1 py-0.5 text-emerald-200">
            {item.text}{item.start != null ? ` [${item.start.toFixed(2)}s]` : ''}{' '}
          </span>
        );
      }

      if (item.type === 'missing') {
        return (
          <span key={index} className="rounded-md bg-rose-500/10 px-1 py-0.5 text-rose-200 line-through">
            {item.text}{item.start != null ? ` [${item.start.toFixed(2)}s]` : ''}{' '}
          </span>
        );
      }

      return (
        <span key={index} className="rounded-md bg-amber-500/10 px-1 py-0.5 text-amber-200">
          {item.text}
          {item.start != null ? <span className="ml-1 text-[11px] text-slate-400">[{item.start.toFixed(2)}s]</span> : null}
          {item.expected ? <span className="ml-1 text-[11px] text-slate-400">({item.expected})</span> : null}{' '}
        </span>
      );
    });
  };

  return (
    <section className="mt-8 rounded-3xl border border-slate-700 bg-slate-900/80 p-8 shadow-xl shadow-slate-950/40">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h2 className="text-2xl font-semibold text-cyan-300">Assessment Result</h2>
          <p className="mt-3 text-slate-300">Your voice recording has been analyzed. Review the transcript, score, and recommended improvements.</p>
        </div>
        <div className="rounded-3xl bg-slate-950/90 p-5 text-slate-300">
          <div className="text-sm uppercase tracking-[0.24em] text-slate-500">Transcript length</div>
          <div className="mt-2 text-xl font-semibold text-slate-100">{result.transcript?.split(/\s+/).filter(Boolean).length || 0} words</div>
        </div>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1.2fr_0.8fr_0.8fr_0.8fr]">
        <ScoreRing value={result.overallScore ?? result.score ?? 0} label="Overall" sublabel={result.communicationLevel || 'Ready'} />
        <ScoreBadge label="Reading Accuracy" value={result.metrics.readingAccuracy} color="border-cyan-400" suffix="%" />
        <ScoreBadge label="Grammar" value={result.metrics.grammarScore ?? 0} color="border-emerald-400" suffix="%" />
        <ScoreBadge label="WPM" value={result.metrics.wpm} color="border-violet-400" />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <div className="rounded-3xl border border-slate-700 bg-slate-950/90 p-6">
          <h3 className="text-lg font-semibold text-slate-100">Transcript snapshot</h3>
          <p className="mt-4 whitespace-pre-line rounded-3xl bg-slate-900/80 p-4 text-slate-300">{result.transcript || 'Transcript not available.'}</p>
        </div>

        <div className="rounded-3xl border border-slate-700 bg-slate-950/90 p-6">
          <h3 className="text-lg font-semibold text-slate-100">Word-level alignment</h3>
          <div className="mt-4 flex flex-wrap gap-1 text-sm leading-7 text-slate-300">{renderAlignment()}</div>
          <AlignmentLegend />
        </div>
      </div>

          <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <MetricCard label="Reading Accuracy" value={`${result.metrics.readingAccuracy}%`} description="How closely your words matched the passage." />
        <MetricCard label="WPM" value={result.metrics.wpm} description="Speaking rate during the recording." />
        <MetricCard label="Pause Quality" value={`${result.metrics.pauseQuality}%`} description="Pauses measured against natural speech flow." />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <MetricCard label="Grammar" value={`${result.metrics.grammarScore}%`} description="Sentence quality and punctuation usage." />
        <MetricCard label="Confidence" value={`${result.metrics.confidenceScore}%`} description="How assured the delivery appears." />
        <MetricCard label="Technical vocab" value={`${result.metrics.technicalVocabularyScore}%`} description="Use of relevant technical terms." />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <MetricCard label="Filler words" value={result.metrics.fillerWords} description="Detected filler word count." />
        <MetricCard label="WER" value={result.metrics.wer} description="Word error rate relative to the passage." />
        <MetricCard label="CER" value={result.metrics.cer} description="Character error rate relative to the passage." />
      </div>

      <div className="mt-6 rounded-3xl border border-slate-700 bg-slate-950/90 p-6">
        <h3 className="text-lg font-semibold text-slate-100">Pause analysis</h3>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <div className="rounded-3xl bg-slate-900/80 p-4 text-slate-300">
            <div className="text-sm uppercase tracking-[0.24em] text-slate-500">Total silence</div>
            <div className="mt-2 text-2xl font-semibold text-slate-100">{result.metrics.totalSilenceSeconds}s</div>
          </div>
          <div className="rounded-3xl bg-slate-900/80 p-4 text-slate-300">
            <div className="text-sm uppercase tracking-[0.24em] text-slate-500">Pauses</div>
            <div className="mt-2 text-2xl font-semibold text-slate-100">{result.metrics.pauseCount}</div>
          </div>
          <div className="rounded-3xl bg-slate-900/80 p-4 text-slate-300">
            <div className="text-sm uppercase tracking-[0.24em] text-slate-500">Avg pause</div>
            <div className="mt-2 text-2xl font-semibold text-slate-100">{result.metrics.averagePauseSeconds}s</div>
          </div>
        </div>
      </div>

      <div className="mt-6 rounded-3xl border border-slate-700 bg-slate-950/90 p-6">
        <h3 className="text-lg font-semibold text-slate-100">Pause analysis</h3>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <div className="rounded-3xl bg-slate-900/80 p-4 text-slate-300">
            <div className="text-sm uppercase tracking-[0.24em] text-slate-500">Total silence</div>
            <div className="mt-2 text-2xl font-semibold text-slate-100">{result.metrics.totalSilenceSeconds}s</div>
          </div>
          <div className="rounded-3xl bg-slate-900/80 p-4 text-slate-300">
            <div className="text-sm uppercase tracking-[0.24em] text-slate-500">Pauses</div>
            <div className="mt-2 text-2xl font-semibold text-slate-100">{result.metrics.pauseCount}</div>
          </div>
          <div className="rounded-3xl bg-slate-900/80 p-4 text-slate-300">
            <div className="text-sm uppercase tracking-[0.24em] text-slate-500">Avg pause</div>
            <div className="mt-2 text-2xl font-semibold text-slate-100">{result.metrics.averagePauseSeconds}s</div>
          </div>
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <div className="rounded-3xl bg-slate-950/90 p-6">
          <h3 className="text-lg font-semibold text-slate-100">Strengths</h3>
          <ul className="mt-4 list-disc space-y-2 pl-5 text-slate-300">
            {result.strengths.length ? result.strengths.map((item, index) => <li key={index}>{item}</li>) : <li className="text-slate-500">No strengths detected yet.</li>}
          </ul>
        </div>
        <div className="rounded-3xl bg-slate-950/90 p-6">
          <h3 className="text-lg font-semibold text-slate-100">Weaknesses</h3>
          <ul className="mt-4 list-disc space-y-2 pl-5 text-slate-300">
            {result.weaknesses.length ? result.weaknesses.map((item, index) => <li key={index}>{item}</li>) : <li className="text-slate-500">No weaknesses detected.</li>}
          </ul>
        </div>
        <div className="rounded-3xl bg-slate-950/90 p-6">
          <h3 className="text-lg font-semibold text-slate-100">Improvement Suggestions</h3>
          <ul className="mt-4 list-disc space-y-2 pl-5 text-slate-300">
            {result.suggestions.length ? result.suggestions.map((item, index) => <li key={index}>{item}</li>) : <li className="text-slate-500">No suggestions available.</li>}
          </ul>
        </div>
      </div>

      {result.feedback ? (
        <div className="mt-6 rounded-3xl border border-cyan-700/40 bg-slate-950/90 p-6">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
            <div>
              <h3 className="text-lg font-semibold text-slate-100">Gemini feedback</h3>
              <p className="mt-2 text-slate-300">{result.feedback.professionalFeedback}</p>
            </div>
            <div className="rounded-3xl bg-cyan-500/10 px-4 py-3 text-sm text-cyan-200">
              {result.feedback.interviewReadiness || 'Moderate'} readiness
            </div>
          </div>
          <div className="mt-6 grid gap-6 lg:grid-cols-2">
            <div>
              <h4 className="text-sm font-semibold uppercase tracking-[0.24em] text-slate-500">Strengths</h4>
              <ul className="mt-3 list-disc space-y-2 pl-5 text-slate-300">
                {(result.feedback.strengths || []).map((item, index) => <li key={index}>{item}</li>)}
              </ul>
            </div>
            <div>
              <h4 className="text-sm font-semibold uppercase tracking-[0.24em] text-slate-500">Suggestions</h4>
              <ul className="mt-3 list-disc space-y-2 pl-5 text-slate-300">
                {(result.feedback.personalizedSuggestions || []).map((item, index) => <li key={index}>{item}</li>)}
              </ul>
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
}

export default AssessmentResult;
