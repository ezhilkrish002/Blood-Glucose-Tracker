import { Loader2 } from 'lucide-react';

const SIZE = {
  sm: 16,
  md: 28,
  lg: 40,
};

export default function Spinner({
  size = 'md',
  label,
  className = '',
  labelClassName = '',
}) {
  const px = SIZE[size] || SIZE.md;

  return (
    <div
      className={`inline-flex flex-col items-center justify-center gap-3 ${className}`}
      role="status"
      aria-live="polite"
      aria-busy="true"
    >
      <Loader2
        size={px}
        className="animate-sweety-spin text-primary"
        aria-hidden="true"
        strokeWidth={2.25}
      />
      {label ? (
        <span className={`text-sm text-muted ${labelClassName}`}>{label}</span>
      ) : (
        <span className="sr-only">Loading</span>
      )}
    </div>
  );
}
