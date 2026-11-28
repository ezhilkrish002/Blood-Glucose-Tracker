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

function formatTick(value) {
  try {
    return format(parseISO(value), 'MMM d');
  } catch {
    return value;
  }
}

export default function GlucoseChart({ data = [] }) {
  if (!data.length) {
    return (
      <div className="flex h-64 items-center justify-center rounded-2xl border border-dashed border-border bg-surface text-sm text-muted">
        No chart data for this month yet.
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-border bg-surface p-4 sm:p-5">
      <h3 className="font-display text-lg font-semibold text-text">Monthly trend</h3>
      <p className="mt-1 text-sm text-muted">Daily average, high, and low glucose values</p>
      <div className="mt-4 h-72 w-full" role="img" aria-label="Glucose readings chart for selected month">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#EDE8E6" />
            <XAxis
              dataKey="date"
              tickFormatter={formatTick}
              stroke="#817A80"
              fontSize={12}
            />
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
              dot={false}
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
