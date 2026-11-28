export default function StatCard({ label, value, unit, hint }) {
  return (
    <div className="rounded-2xl border border-border bg-surface p-4 sm:p-5">
      <p className="text-sm text-muted">{label}</p>
      <div className="mt-2 flex items-baseline gap-1.5">
        <span className="font-display text-2xl font-semibold tracking-tight text-text sm:text-3xl">
          {value ?? '—'}
        </span>
        {unit && value != null && <span className="text-xs text-muted">{unit}</span>}
      </div>
      {hint && <p className="mt-1 text-xs text-muted">{hint}</p>}
    </div>
  );
}
