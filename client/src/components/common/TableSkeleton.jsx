export default function TableSkeleton({ rows = 5, cols = 3 }) {
  const gridClass =
    cols <= 2
      ? 'sm:grid-cols-2'
      : cols === 3
        ? 'sm:grid-cols-3'
        : 'sm:grid-cols-4';

  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-surface">
      <div className="space-y-0">
        <div className={`grid gap-3 border-b border-border bg-background/80 px-4 py-3 ${gridClass}`}>
          {Array.from({ length: cols }).map((_, i) => (
            <div key={`h-${i}`} className="h-4 w-24 animate-pulse rounded bg-border/80" />
          ))}
        </div>
        {Array.from({ length: rows }).map((_, row) => (
          <div
            key={`r-${row}`}
            className={`grid gap-3 border-b border-border/70 px-4 py-3 last:border-b-0 ${gridClass}`}
          >
            {Array.from({ length: cols }).map((__, col) => (
              <div
                key={`c-${row}-${col}`}
                className="h-4 animate-pulse rounded bg-border/60"
                style={{ width: `${55 + ((row + col) % 3) * 12}%` }}
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
