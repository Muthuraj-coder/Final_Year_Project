function ScoreRing({ value, label, sublabel }) {
  const radius = 46;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (Math.max(0, Math.min(100, value)) / 100) * circumference;

  return (
    <div className="flex flex-col items-center justify-center rounded-3xl bg-slate-950/90 p-6 text-center shadow-md shadow-slate-950/20">
      <div className="relative flex h-32 w-32 items-center justify-center">
        <svg viewBox="0 0 120 120" className="h-32 w-32 -rotate-90">
          <circle cx="60" cy="60" r={radius} stroke="#1e293b" strokeWidth="12" fill="none" />
          <circle
            cx="60"
            cy="60"
            r={radius}
            stroke="#22d3ee"
            strokeWidth="12"
            fill="none"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <div className="text-3xl font-semibold text-slate-100">{value}</div>
          <div className="text-xs uppercase tracking-[0.24em] text-slate-500">/100</div>
        </div>
      </div>
      <div className="mt-4 text-sm font-semibold uppercase tracking-[0.24em] text-slate-500">{label}</div>
      {sublabel ? <div className="mt-1 text-sm text-slate-400">{sublabel}</div> : null}
    </div>
  );
}

export default ScoreRing;
