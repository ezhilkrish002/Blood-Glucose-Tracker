import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { format, parseISO, endOfMonth, startOfMonth } from 'date-fns';
import { ArrowLeft, CalendarDays } from 'lucide-react';
import Input from '../components/common/Input';
import FilterTabs from '../components/common/FilterTabs';
import ReportPanel from '../components/reports/ReportPanel';
import GlucoseChart from '../components/reports/GlucoseChart';
import PageLoader from '../components/common/PageLoader';
import { formatDisplayDate, monthParam, todayISO } from '../utils/date';
import * as doctorApi from '../services/doctorService';

const REPORT_OPTIONS = [
  { value: 'daily', label: 'Daily' },
  { value: 'mtd', label: 'Month-to-date' },
  { value: 'monthly', label: 'Monthly' },
  { value: 'trend', label: 'Trend' },
];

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

function monthBounds(monthStr) {
  const start = `${monthStr}-01`;
  const end = format(endOfMonth(parseISO(start)), 'yyyy-MM-dd');
  return { start, end };
}

export default function PatientReportsPage() {
  const { patientId } = useParams();
  const [patient, setPatient] = useState(null);
  const [mode, setMode] = useState('monthly');
  const [date, setDate] = useState(todayISO());
  const [month, setMonth] = useState(monthParam(todayISO()));
  const [fromFilter, setFromFilter] = useState('');
  const [toFilter, setToFilter] = useState('');
  const [patientLoading, setPatientLoading] = useState(true);
  const [loading, setLoading] = useState(true);
  const [chartLoading, setChartLoading] = useState(true);
  const [report, setReport] = useState(null);
  const [chart, setChart] = useState([]);
  const [chartPeriod, setChartPeriod] = useState(null);
  const requestIdRef = useRef(0);

  const trendRangeReady = Boolean(fromFilter && toFilter && fromFilter <= toFilter);
  const trendRangeInvalid = Boolean(fromFilter && toFilter && fromFilter > toFilter);
  const selectedMonthBounds = useMemo(() => monthBounds(month), [month]);

  const chartQuery = useMemo(() => {
    if (mode === 'daily') {
      return { from: date, to: date, label: formatDisplayDate(date) };
    }
    if (mode === 'mtd') {
      const start = format(startOfMonth(parseISO(date)), 'yyyy-MM-dd');
      return { from: start, to: date, label: rangeLabel(start, date) };
    }
    if (mode === 'monthly') {
      return {
        from: selectedMonthBounds.start,
        to: selectedMonthBounds.end,
        label: `${monthLabel(month)} · full month`,
      };
    }
    if (trendRangeReady) {
      return {
        from: fromFilter,
        to: toFilter,
        label: rangeLabel(fromFilter, toFilter),
      };
    }
    return {
      date: `${month}-01`,
      label: `${monthLabel(month)} · full month`,
    };
  }, [mode, date, month, fromFilter, toFilter, trendRangeReady, selectedMonthBounds]);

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
      return {
        title: 'Monthly report',
        detail: `Full calendar month · ${rangeLabel(selectedMonthBounds.start, selectedMonthBounds.end)}`,
      };
    }
    return {
      title: 'Monthly trend',
      detail: trendRangeReady
        ? `Custom range · ${rangeLabel(fromFilter, toFilter)}`
        : `Daily average, high, and low for ${monthLabel(month)}`,
    };
  }, [mode, date, month, fromFilter, toFilter, trendRangeReady, selectedMonthBounds]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setPatientLoading(true);
      try {
        const res = await doctorApi.getPatient(patientId);
        if (!cancelled) setPatient(res.data.patient);
      } catch (err) {
        if (!cancelled) {
          setPatient(null);
          toast.error(err.message || 'Failed to load patient');
        }
      } finally {
        if (!cancelled) setPatientLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [patientId]);

  useEffect(() => {
    if (!patientId) return undefined;
    const requestId = ++requestIdRef.current;
    let cancelled = false;

    async function load() {
      setLoading(true);
      setChartLoading(true);
      setChart([]);
      setChartPeriod(null);
      try {
        const chartPromise = doctorApi.getPatientChartData(
          patientId,
          chartQuery.from && chartQuery.to
            ? { from: chartQuery.from, to: chartQuery.to }
            : { date: chartQuery.date }
        );

        let reportPromise = Promise.resolve(null);
        if (mode === 'daily') {
          reportPromise = doctorApi.getPatientDailyReport(patientId, date);
        } else if (mode === 'mtd') {
          reportPromise = doctorApi.getPatientMonthToDateReport(patientId, date);
        } else if (mode === 'monthly') {
          reportPromise = doctorApi.getPatientPreviousMonthReport(
            patientId,
            firstDayNextMonth(month)
          );
        }

        const [chartRes, reportRes] = await Promise.all([chartPromise, reportPromise]);
        if (requestId !== requestIdRef.current || cancelled) return;

        setChart(chartRes.data.chart?.data || []);
        setChartPeriod(chartRes.data.chart?.period || null);
        setReport(mode === 'trend' ? null : reportRes?.data?.report || null);
      } catch (err) {
        if (requestId !== requestIdRef.current || cancelled) return;
        toast.error(err.message || 'Failed to load patient reports');
      } finally {
        if (requestId === requestIdRef.current && !cancelled) {
          setLoading(false);
          setChartLoading(false);
        }
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [patientId, mode, date, month, chartQuery]);

  if (patientLoading) {
    return <PageLoader label="Loading patient reports..." />;
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <Link
          to="/patients"
          className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-text"
        >
          <ArrowLeft size={14} />
          Back to patients
        </Link>
        <h1 className="mt-3 font-display text-3xl font-semibold text-text">
          {patient?.name || 'Patient'} reports
        </h1>
        <p className="mt-1 text-sm text-muted">
          {patient?.email || 'Review assigned patient glucose insights.'}
          {patient?.readingCount != null ? ` · ${patient.readingCount} readings` : ''}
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
            onChange={(next) => {
              setMode(next);
              if (next === 'trend') {
                setFromFilter('');
                setToFilter('');
              }
            }}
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
            />
          )}

          {(mode === 'monthly' || mode === 'trend') && (
            <Input
              label="Month"
              type="month"
              max={monthParam(todayISO())}
              value={month}
              onChange={(e) => {
                setMonth(e.target.value);
                setFromFilter('');
                setToFilter('');
              }}
            />
          )}

          {mode === 'trend' && (
            <>
              <Input
                label="From"
                type="date"
                min={selectedMonthBounds.start}
                max={toFilter || selectedMonthBounds.end}
                value={fromFilter}
                onChange={(e) => setFromFilter(e.target.value)}
              />
              <Input
                label="To"
                type="date"
                min={fromFilter || selectedMonthBounds.start}
                max={selectedMonthBounds.end}
                value={toFilter}
                onChange={(e) => setToFilter(e.target.value)}
                error={trendRangeInvalid ? 'To date must be on or after From date.' : undefined}
              />
            </>
          )}
        </div>

        <div className="mt-4 rounded-xl bg-background px-4 py-3">
          <p className="text-sm font-medium text-text">{periodHint.title}</p>
          <p className="mt-0.5 text-sm text-muted">{periodHint.detail}</p>
        </div>
      </section>

      <GlucoseChart
        data={chart}
        loading={chartLoading}
        title="Trend graph"
        subtitle={`Daily average, high, and low · ${chartQuery.label}`}
        period={chartPeriod}
      />

      {mode !== 'trend' && (
        <ReportPanel
          title={periodHint.title}
          subtitle={periodHint.detail}
          report={report}
          loading={loading}
          showReadings
        />
      )}
    </div>
  );
}
