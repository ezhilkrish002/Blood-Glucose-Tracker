import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import Input from '../components/common/Input';
import ReportPanel from '../components/reports/ReportPanel';
import GlucoseChart from '../components/reports/GlucoseChart';
import { todayISO } from '../utils/date';
import * as reportApi from '../services/reportService';

export default function ReportsPage() {
  const [date, setDate] = useState(todayISO());
  const [loading, setLoading] = useState(true);
  const [daily, setDaily] = useState(null);
  const [mtd, setMtd] = useState(null);
  const [prevMonth, setPrevMonth] = useState(null);
  const [chart, setChart] = useState([]);

  const load = useCallback(async () => {
    if (!date) return;
    setLoading(true);
    try {
      const [dailyRes, mtdRes, monthlyRes, chartRes] = await Promise.all([
        reportApi.getDailyReport(date),
        reportApi.getMonthToDateReport(date),
        reportApi.getPreviousMonthReport(date),
        reportApi.getChartData(date),
      ]);
      setDaily(dailyRes.data.report);
      setMtd(mtdRes.data.report);
      setPrevMonth(monthlyRes.data.report);
      setChart(chartRes.data.chart?.data || []);
    } catch (err) {
      toast.error(err.message || 'Failed to load reports');
    } finally {
      setLoading(false);
    }
  }, [date]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-3xl font-semibold text-text">Reports</h1>
          <p className="mt-1 text-sm text-muted">
            Daily, month-to-date, and previous-month glucose insights.
          </p>
        </div>
        <div className="w-full sm:w-56">
          <Input
            label="Selected date"
            type="date"
            max={todayISO()}
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
        </div>
      </div>

      <GlucoseChart data={chart} />

      <ReportPanel
        title="Daily report"
        subtitle={daily?.period?.label}
        report={daily}
        loading={loading}
      />
      <ReportPanel
        title="Month-to-date report"
        subtitle={mtd?.period?.label}
        report={mtd}
        loading={loading}
      />
      <ReportPanel
        title="Previous month report"
        subtitle={prevMonth?.period?.label}
        report={prevMonth}
        loading={loading}
      />
    </div>
  );
}
