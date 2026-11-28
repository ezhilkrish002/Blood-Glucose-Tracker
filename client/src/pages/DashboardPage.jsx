import { useCallback, useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { Plus } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import Button from '../components/common/Button';
import StatCard from '../components/common/StatCard';
import Modal from '../components/common/Modal';
import ConfirmDialog from '../components/common/ConfirmDialog';
import LoadingSpinner from '../components/common/LoadingSpinner';
import SlotCard from '../components/dashboard/SlotCard';
import ReadingForm from '../components/readings/ReadingForm';
import { SLOT_OPTIONS } from '../constants/slots';
import { firstName, formatLongDate, todayISO } from '../utils/date';
import * as readingApi from '../services/readingService';
import * as reportApi from '../services/reportService';

export default function DashboardPage() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [readings, setReadings] = useState([]);
  const [stats, setStats] = useState(null);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);
  const [serverErrors, setServerErrors] = useState([]);
  const [deleting, setDeleting] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const today = todayISO();

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [listRes, reportRes] = await Promise.all([
        readingApi.listReadings({ date: today, limit: 10 }),
        reportApi.getDailyReport(today),
      ]);
      setReadings(listRes.data.readings || []);
      setStats(reportRes.data.report.statistics);
    } catch (err) {
      toast.error(err.message || 'Failed to load dashboard');
    } finally {
      setLoading(false);
    }
  }, [today]);

  useEffect(() => {
    load();
  }, [load]);

  const readingsBySlot = useMemo(() => {
    const map = {};
    readings.forEach((r) => {
      map[r.slot] = r;
    });
    return map;
  }, [readings]);

  const openCreate = () => {
    setEditing(null);
    setServerErrors([]);
    setFormOpen(true);
  };

  const openEdit = (reading) => {
    setEditing(reading);
    setServerErrors([]);
    setFormOpen(true);
  };

  const handleSave = async (values) => {
    setSaving(true);
    setServerErrors([]);
    try {
      if (editing?.id) {
        await readingApi.updateReading(editing.id, values);
        toast.success('Reading updated');
      } else {
        await readingApi.createReading(values);
        toast.success('Reading saved');
      }
      setFormOpen(false);
      setEditing(null);
      await load();
    } catch (err) {
      setServerErrors(err.errors || []);
      toast.error(err.message || 'Could not save reading');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleting) return;
    setDeleteLoading(true);
    try {
      await readingApi.deleteReading(deleting.id);
      toast.success('Reading deleted');
      setDeleting(null);
      await load();
    } catch (err) {
      toast.error(err.message || 'Could not delete reading');
    } finally {
      setDeleteLoading(false);
    }
  };

  if (loading) return <LoadingSpinner label="Loading your day..." />;

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm text-muted">{formatLongDate()}</p>
          <h1 className="mt-1 font-display text-3xl font-semibold text-text">
            Good day, {firstName(user?.name)}
          </h1>
          <p className="mt-1 text-sm text-muted">
            Here is today&apos;s glucose overview.
          </p>
        </div>
        <Button onClick={openCreate}>
          <Plus size={16} />
          Add Reading
        </Button>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Today's highest" value={stats?.highest} unit="mg/dL" />
        <StatCard label="Today's lowest" value={stats?.lowest} unit="mg/dL" />
        <StatCard label="Today's average" value={stats?.average} unit="mg/dL" />
        <StatCard label="Readings today" value={stats?.count ?? 0} />
      </div>

      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-xl font-semibold text-text">Daily slots</h2>
          <p className="text-sm text-muted">{readings.length} of 4 recorded</p>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {SLOT_OPTIONS.map((slot) => (
            <SlotCard
              key={slot.value}
              slot={slot.value}
              reading={readingsBySlot[slot.value]}
              onEdit={openEdit}
              onDelete={setDeleting}
            />
          ))}
        </div>
      </section>

      <Modal
        open={formOpen}
        onClose={() => !saving && setFormOpen(false)}
        title={editing ? 'Edit reading' : 'Add reading'}
      >
        <ReadingForm
          initialValues={editing}
          onSubmit={handleSave}
          onCancel={() => setFormOpen(false)}
          loading={saving}
          serverErrors={serverErrors}
        />
      </Modal>

      <ConfirmDialog
        open={Boolean(deleting)}
        title="Delete reading?"
        message="This reading will be permanently removed. This cannot be undone."
        confirmLabel="Delete"
        danger
        loading={deleteLoading}
        onCancel={() => setDeleting(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
