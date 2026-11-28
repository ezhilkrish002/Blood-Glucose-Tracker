import { Pencil, Trash2 } from 'lucide-react';
import { getSlotLabel } from '../../constants/slots';

export default function SlotCard({ slot, reading, onEdit, onDelete }) {
  const recorded = Boolean(reading);

  return (
    <div className="rounded-2xl border border-border bg-surface p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-text">{getSlotLabel(slot)}</p>
          <p
            className={`mt-1 text-xs font-medium ${
              recorded ? 'text-success' : 'text-muted'
            }`}
          >
            {recorded ? 'Recorded' : 'Not recorded'}
          </p>
        </div>
        {recorded && (
          <div className="flex gap-1">
            <button
              type="button"
              onClick={() => onEdit(reading)}
              className="rounded-lg p-1.5 text-muted hover:bg-background hover:text-text"
              aria-label={`Edit ${getSlotLabel(slot)} reading`}
            >
              <Pencil size={15} />
            </button>
            <button
              type="button"
              onClick={() => onDelete(reading)}
              className="rounded-lg p-1.5 text-muted hover:bg-background hover:text-danger"
              aria-label={`Delete ${getSlotLabel(slot)} reading`}
            >
              <Trash2 size={15} />
            </button>
          </div>
        )}
      </div>

      <div className="mt-4 flex items-baseline gap-1.5">
        <span className="font-display text-3xl font-semibold text-text">
          {recorded ? reading.value : '—'}
        </span>
        <span className="text-xs text-muted">mg/dL</span>
      </div>
    </div>
  );
}
