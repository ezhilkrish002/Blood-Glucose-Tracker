import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { format, parseISO } from 'date-fns';
import SectionLoader from '../common/SectionLoader';
import { formatDisplayDate } from '../../utils/date';

function formatTick(value) {
  try {
    return format(parseISO(value), 'MMM d');
  } catch {
    return value;
  }
}

export default function GlucoseChart({
  data = [],
  loading = false,
  title = 'Monthly trend',
  subtitle,
  period,
  monthLabel,
}) {
  const resolvedSubtitle =
    subtitle ||
    (monthLabel
      ? `Daily average, high, and low glucose values · ${monthLabel}`
      : 'Daily average, high, and low glucose values');

  if (loading) {
    return (
      <div className="rounded-2xl border border-border bg-surface p-5">
        <h3 className="font-display text-lg font-semibold text-text">{title}</h3>
        <p className="mt-1 text-sm text-muted">{resolvedSubtitle}</p>
        <SectionLoader
          label="Loading chart..."
          minHeight="18rem"
          bordered={false}
          className="mt-2"
        />
      </div>
    );
  }

  if (!data.length) {
    return (
      <div className="rounded-2xl border border-border bg-surface p-5">
        <h3 className="font-display text-lg font-semibold text-text">{title}</h3>
        <p className="mt-1 text-sm text-muted">{resolvedSubtitle}</p>
        <div className="mt-4 flex h-56 items-center justify-center rounded-xl border border-dashed border-border text-sm text-muted">
          No readings in this filter range yet.
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-border bg-surface p-4 sm:p-5">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h3 className="font-display text-lg font-semibold text-text">{title}</h3>
          <p className="mt-1 text-sm text-muted">{resolvedSubtitle}</p>
        </div>
        {period?.start && period?.end && (
          <p className="text-xs text-muted">
            {formatDisplayDate(period.start)}
            {period.start !== period.end ? ` – ${formatDisplayDate(period.end)}` : ''}
          </p>
        )}
      </div>
      <div
        className="mt-4 h-72 w-full"
        role="img"
        aria-label="Glucose trend chart for the selected filter"
      >
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#EDE8E6" />
            <XAxis dataKey="date" tickFormatter={formatTick} stroke="#817A80" fontSize={12} />
            <YAxis stroke="#817A80" fontSize={12} domain={['auto', 'auto']} />
            <Tooltip
              contentStyle={{
                borderRadius: 12,
                borderColor: '#EDE8E6',
                fontSize: 13,
              }}
              labelFormatter={(label) => formatTick(label)}
            />
            <Legend />
            <Line
              type="monotone"
              dataKey="average"
              name="Average"
              stroke="#E77B91"
              strokeWidth={2}
              dot={{ r: 3 }}
              activeDot={{ r: 5 }}
            />
            <Line
              type="monotone"
              dataKey="highest"
              name="Highest"
              stroke="#D95D62"
              strokeWidth={1.5}
              strokeDasharray="4 4"
              dot={false}
            />
            <Line
              type="monotone"
              dataKey="lowest"
              name="Lowest"
              stroke="#3D9B79"
              strokeWidth={1.5}
              strokeDasharray="4 4"
              dot={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
