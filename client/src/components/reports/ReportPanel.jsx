import StatCard from '../common/StatCard';
import EmptyState from '../common/EmptyState';
import { ClipboardList } from 'lucide-react';
import { getSlotLabel } from '../../constants/slots';
import { formatDisplayDate } from '../../utils/date';

export default function ReportPanel({
  title,
  subtitle,
  report,
  loading,
  showReadings = true,
}) {
  if (loading) {
    return (
      <div className="rounded-2xl border border-border bg-surface p-5">
        <div className="h-5 w-40 animate-pulse rounded bg-border" />
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-24 animate-pulse rounded-xl bg-border/60" />
          ))}
        </div>
      </div>
    );
  }

  if (!report || report.empty) {
    return (
      <div className="rounded-2xl border border-border bg-surface p-5">
        <h3 className="font-display text-lg font-semibold text-text">{title}</h3>
        {subtitle && <p className="mt-1 text-sm text-muted">{subtitle}</p>}
        <div className="mt-4">
          <EmptyState
            icon={ClipboardList}
            title="No readings for this period"
            description="Add glucose readings to see statistics here."
          />
        </div>
      </div>
    );
  }

  const { statistics, readings } = report;

  return (
    <div className="rounded-2xl border border-border bg-surface p-5">
      <h3 className="font-display text-lg font-semibold text-text">{title}</h3>
      {subtitle && <p className="mt-1 text-sm text-muted">{subtitle}</p>}

      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Highest" value={statistics.highest} unit="mg/dL" />
        <StatCard label="Lowest" value={statistics.lowest} unit="mg/dL" />
        <StatCard label="Average" value={statistics.average} unit="mg/dL" />
        <StatCard label="Readings" value={statistics.count} />
      </div>

      {showReadings && readings?.length > 0 && (
        <div className="mt-5 overflow-x-auto rounded-xl border border-border">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-background/80 text-muted">
              <tr>
                <th className="px-3 py-2.5 font-medium">Date</th>
                <th className="px-3 py-2.5 font-medium">Slot</th>
                <th className="px-3 py-2.5 font-medium">Value</th>
              </tr>
            </thead>
            <tbody>
              {readings.map((r) => (
                <tr key={r.id} className="border-t border-border/70">
                  <td className="px-3 py-2.5 text-text">{formatDisplayDate(r.date)}</td>
                  <td className="px-3 py-2.5 text-text">
                    {r.slotLabel || getSlotLabel(r.slot)}
                  </td>
                  <td className="px-3 py-2.5 text-text">{r.value} mg/dL</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
