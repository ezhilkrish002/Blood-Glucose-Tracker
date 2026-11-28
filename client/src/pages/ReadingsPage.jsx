import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Pencil, Plus, Trash2, ListOrdered } from 'lucide-react';
import Button from '../components/common/Button';
import Input from '../components/common/Input';
import Modal from '../components/common/Modal';
import ConfirmDialog from '../components/common/ConfirmDialog';
import EmptyState from '../components/common/EmptyState';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ReadingForm from '../components/readings/ReadingForm';
import { getSlotLabel } from '../constants/slots';
import { formatDisplayDate, monthParam, todayISO } from '../utils/date';
import * as readingApi from '../services/readingService';

export default function ReadingsPage() {
  const [readings, setReadings] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [dateFilter, setDateFilter] = useState('');
  const [monthFilter, setMonthFilter] = useState('');
  const [page, setPage] = useState(1);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);
  const [serverErrors, setServerErrors] = useState([]);
  const [deleting, setDeleting] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, limit: 10 };
      if (dateFilter) params.date = dateFilter;
      else if (monthFilter) params.month = monthFilter;

      const res = await readingApi.listReadings(params);
      setReadings(res.data.readings || []);
      setPagination(res.data.pagination);
    } catch (err) {
      toast.error(err.message || 'Failed to load readings');
    } finally {
      setLoading(false);
    }
  }, [page, dateFilter, monthFilter]);

  useEffect(() => {
    load();
  }, [load]);

  const clearFilters = () => {
    setDateFilter('');
    setMonthFilter('');
    setPage(1);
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

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-3xl font-semibold text-text">My Readings</h1>
          <p className="mt-1 text-sm text-muted">Browse, filter, and manage your glucose log.</p>
        </div>
        <Button
          onClick={() => {
            setEditing(null);
            setServerErrors([]);
            setFormOpen(true);
          }}
        >
          <Plus size={16} />
          Add Reading
        </Button>
      </div>

      <div className="grid gap-3 rounded-2xl border border-border bg-surface p-4 sm:grid-cols-3">
        <Input
          label="Filter by date"
          type="date"
          max={todayISO()}
          value={dateFilter}
          onChange={(e) => {
            setDateFilter(e.target.value);
            setMonthFilter('');
            setPage(1);
          }}
        />
        <Input
          label="Filter by month"
          type="month"
          max={monthParam(todayISO())}
          value={monthFilter}
          onChange={(e) => {
            setMonthFilter(e.target.value);
            setDateFilter('');
            setPage(1);
          }}
        />
        <div className="flex items-end">
          <Button variant="outline" className="w-full" onClick={clearFilters}>
            Clear filters
          </Button>
        </div>
      </div>

      {loading ? (
        <LoadingSpinner />
      ) : readings.length === 0 ? (
        <EmptyState
          icon={ListOrdered}
          title="No readings found"
          description="Try a different filter or add your first reading."
          action={
            <Button
              onClick={() => {
                setEditing(null);
                setFormOpen(true);
              }}
            >
              Add Reading
            </Button>
          }
        />
      ) : (
        <>
          <div className="overflow-hidden rounded-2xl border border-border bg-surface">
            <div className="hidden md:block">
              <table className="min-w-full text-left text-sm">
                <thead className="bg-background/80 text-muted">
                  <tr>
                    <th className="px-4 py-3 font-medium">Date</th>
                    <th className="px-4 py-3 font-medium">Time slot</th>
                    <th className="px-4 py-3 font-medium">Glucose</th>
                    <th className="px-4 py-3 font-medium text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {readings.map((r) => (
                    <tr key={r.id} className="border-t border-border">
                      <td className="px-4 py-3">{formatDisplayDate(r.date)}</td>
                      <td className="px-4 py-3">{r.slotLabel || getSlotLabel(r.slot)}</td>
                      <td className="px-4 py-3">{r.value} mg/dL</td>
                      <td className="px-4 py-3">
                        <div className="flex justify-end gap-1">
                          <button
                            type="button"
                            className="rounded-lg p-2 text-muted hover:bg-background hover:text-text"
                            onClick={() => {
                              setEditing(r);
                              setServerErrors([]);
                              setFormOpen(true);
                            }}
                            aria-label="Edit reading"
                          >
                            <Pencil size={15} />
                          </button>
                          <button
                            type="button"
                            className="rounded-lg p-2 text-muted hover:bg-background hover:text-danger"
                            onClick={() => setDeleting(r)}
                            aria-label="Delete reading"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="space-y-3 p-3 md:hidden">
              {readings.map((r) => (
                <div key={r.id} className="rounded-xl border border-border p-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-medium text-text">{formatDisplayDate(r.date)}</p>
                      <p className="text-sm text-muted">{r.slotLabel || getSlotLabel(r.slot)}</p>
                    </div>
                    <p className="font-display text-xl font-semibold">{r.value}</p>
                  </div>
                  <div className="mt-3 flex gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setEditing(r);
                        setFormOpen(true);
                      }}
                    >
                      Edit
                    </Button>
                    <Button size="sm" variant="ghost" onClick={() => setDeleting(r)}>
                      Delete
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between">
            <p className="text-sm text-muted">
              Page {pagination.page} of {pagination.totalPages} · {pagination.total} total
            </p>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
              >
                Previous
              </Button>
              <Button
                variant="outline"
                size="sm"
                disabled={page >= pagination.totalPages}
                onClick={() => setPage((p) => p + 1)}
              >
                Next
              </Button>
            </div>
          </div>
        </>
      )}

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
        message="This reading will be permanently removed."
        confirmLabel="Delete"
        danger
        loading={deleteLoading}
        onCancel={() => setDeleting(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
