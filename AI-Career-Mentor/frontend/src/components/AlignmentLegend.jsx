function AlignmentLegend() {
  return (
    <div className="mt-6 rounded-3xl border border-slate-700 bg-slate-950/90 p-4 text-slate-300">
      <div className="text-sm uppercase tracking-[0.24em] text-slate-500">Alignment legend</div>
      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        <div className="rounded-2xl bg-emerald-500/10 p-3 text-center text-emerald-200">Correct words</div>
        <div className="rounded-2xl bg-amber-500/10 p-3 text-center text-amber-200">Substituted words</div>
        <div className="rounded-2xl bg-rose-500/10 p-3 text-center text-rose-200">Missing words</div>
      </div>
    </div>
  );
}

export default AlignmentLegend;
