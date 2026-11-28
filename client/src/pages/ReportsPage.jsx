import { useEffect, useMemo, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { format, parseISO, endOfMonth, startOfMonth } from 'date-fns';
import { ChartLine, CalendarDays } from 'lucide-react';
import Input from '../components/common/Input';
import FilterTabs from '../components/common/FilterTabs';
import ReportPanel from '../components/reports/ReportPanel';
import GlucoseChart from '../components/reports/GlucoseChart';
import { formatDisplayDate, monthParam, todayISO } from '../utils/date';
import * as reportApi from '../services/reportService';

const REPORT_OPTIONS = [
  { value: 'daily', label: 'Daily' },
  { value: 'mtd', label: 'Month-to-date' },
  { value: 'monthly', label: 'Monthly' },
  { value: 'trend', label: 'Trend' },
];

/** Anchor date so previous-month API returns the selected YYYY-MM month. */
function firstDayNextMonth(monthStr) {
  const [y, m] = monthStr.split('-').map(Number);
  const nextMonth = m === 12 ? 1 : m + 1;
  const nextYear = m === 12 ? y + 1 : y;
  return `${nextYear}-${String(nextMonth).padStart(2, '0')}-01`;
}

function monthLabel(monthStr) {
  try {
    return format(parseISO(`${monthStr}-01`), 'MMMM yyyy');
  } catch {
    return monthStr;
  }
}

function rangeLabel(from, to) {
  return `${formatDisplayDate(from)} – ${formatDisplayDate(to)}`;
}

export default function ReportsPage() {
  const [mode, setMode] = useState('daily');
  const [date, setDate] = useState(todayISO());
  const [month, setMonth] = useState(monthParam(todayISO()));
  const [loading, setLoading] = useState(true);
  const [report, setReport] = useState(null);
  const [chart, setChart] = useState([]);
  const requestIdRef = useRef(0);

  const periodHint = useMemo(() => {
    if (mode === 'daily') {
      return {
        title: 'Daily report',
        detail: `The selected date · ${formatDisplayDate(date)}`,
      };
    }
    if (mode === 'mtd') {
      const start = format(startOfMonth(parseISO(date)), 'yyyy-MM-dd');
      return {
        title: 'Month-to-date report',
        detail: `1st of the month to the selected date · ${rangeLabel(start, date)}`,
      };
    }
    if (mode === 'monthly') {
      const start = `${month}-01`;
      const end = format(endOfMonth(parseISO(start)), 'yyyy-MM-dd');
      return {
        title: 'Monthly report',
        detail: `Full calendar month · ${rangeLabel(start, end)}`,
      };
    }
    return {
      title: 'Monthly trend',
      detail: `Daily average, high, and low for ${monthLabel(month)}`,
    };
  }, [mode, date, month]);

  useEffect(() => {
    const requestId = ++requestIdRef.current;
    let cancelled = false;

    async function load() {
      setLoading(true);
      try {
        if (mode === 'daily') {
          const res = await reportApi.getDailyReport(date);
          if (requestId !== requestIdRef.current || cancelled) return;
          setReport(res.data.report);
          setChart([]);
        } else if (mode === 'mtd') {
          const res = await reportApi.getMonthToDateReport(date);
          if (requestId !== requestIdRef.current || cancelled) return;
          setReport(res.data.report);
          setChart([]);
        } else if (mode === 'monthly') {
          // API returns previous calendar month relative to the given date,
          // so pass the first day of the following month to view the selected month.
          const anchor = firstDayNextMonth(month);
          const res = await reportApi.getPreviousMonthReport(anchor);
          if (requestId !== requestIdRef.current || cancelled) return;
          setReport(res.data.report);
          setChart([]);
        } else {
          const chartDate = `${month}-01`;
          const res = await reportApi.getChartData(chartDate);
          if (requestId !== requestIdRef.current || cancelled) return;
          setReport(null);
          setChart(res.data.chart?.data || []);
        }
      } catch (err) {
        if (requestId !== requestIdRef.current || cancelled) return;
        toast.error(err.message || 'Failed to load reports');
      } finally {
        if (requestId === requestIdRef.current && !cancelled) {
          setLoading(false);
        }
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [mode, date, month]);

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <h1 className="font-display text-3xl font-semibold text-text">Reports</h1>
        <p className="mt-1 text-sm text-muted">
          Switch between daily, month-to-date, monthly, and trend views.
        </p>
      </div>

      <section className="rounded-2xl border border-border bg-surface p-4 sm:p-5">
        <div className="flex items-center gap-2 text-sm font-medium text-text">
          <CalendarDays size={16} className="text-primary" />
          Report filters
        </div>

        <div className="mt-3">
          <FilterTabs
            ariaLabel="Report type"
            options={REPORT_OPTIONS}
            value={mode}
            onChange={setMode}
          />
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {(mode === 'daily' || mode === 'mtd') && (
            <Input
              label={mode === 'daily' ? 'Date' : 'Through date'}
              type="date"
              max={todayISO()}
              value={date}
              onChange={(e) => setDate(e.target.value)}
              hint={
                mode === 'mtd'
                  ? 'Uses the 1st of this month through the date you pick.'
                  : 'Shows readings and stats for this single day.'
              }
            />
          )}

          {(mode === 'monthly' || mode === 'trend') && (
            <Input
              label="Month"
              type="month"
              max={monthParam(todayISO())}
              value={month}
              onChange={(e) => setMonth(e.target.value)}
              hint={
                mode === 'monthly'
                  ? 'Full calendar month of readings and statistics.'
                  : 'Chart of daily average, high, and low values.'
              }
            />
          )}
        </div>

        <div className="mt-4 rounded-xl bg-background px-4 py-3">
          <p className="text-sm font-medium text-text">{periodHint.title}</p>
          <p className="mt-0.5 text-sm text-muted">{periodHint.detail}</p>
        </div>
      </section>

      {mode === 'trend' ? (
        <GlucoseChart data={chart} loading={loading} monthLabel={monthLabel(month)} />
      ) : (
        <ReportPanel
          title={periodHint.title}
          subtitle={periodHint.detail}
          report={report}
          loading={loading}
          showReadings={mode === 'daily' || mode === 'mtd' || mode === 'monthly'}
        />
      )}

      {mode !== 'trend' && !loading && report && !report.empty && (
        <p className="flex items-center gap-2 text-sm text-muted">
          <ChartLine size={14} />
          Tip: open the Trend tab to compare daily averages across the month.
        </p>
      )}
    </div>
  );
}
