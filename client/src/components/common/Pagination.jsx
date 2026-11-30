import Button from './Button';

export default function Pagination({
  page = 1,
  totalPages = 1,
  total = 0,
  limit,
  onPageChange,
  disabled = false,
}) {
  if (!totalPages || totalPages < 1) return null;

  const safePage = Math.min(Math.max(page, 1), totalPages);
  const showingFrom = total === 0 ? 0 : (safePage - 1) * (limit || 0) + 1;
  const showingTo = limit ? Math.min(safePage * limit, total) : total;

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-sm text-muted">
        Page {safePage} of {totalPages}
        {typeof total === 'number' ? ` · ${total} total` : ''}
        {limit && total > 0 ? ` · showing ${showingFrom}–${showingTo}` : ''}
      </p>
      <div className="flex gap-2">
        <Button
          variant="outline"
          size="sm"
          disabled={disabled || safePage <= 1}
          onClick={() => onPageChange?.(safePage - 1)}
        >
          Previous
        </Button>
        <Button
          variant="outline"
          size="sm"
          disabled={disabled || safePage >= totalPages}
          onClick={() => onPageChange?.(safePage + 1)}
        >
          Next
        </Button>
      </div>
    </div>
  );
}
