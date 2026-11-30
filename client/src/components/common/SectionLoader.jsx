import Spinner from './Spinner';

/** Centered loading block for cards, tables, and chart areas. */
export default function SectionLoader({
  label = 'Loading...',
  minHeight = '12rem',
  className = '',
  bordered = true,
}) {
  return (
    <div
      className={`flex w-full flex-col items-center justify-center px-4 py-10 ${
        bordered ? 'rounded-2xl border border-border bg-surface' : ''
      } ${className}`}
      style={{ minHeight }}
      role="status"
      aria-live="polite"
    >
      <Spinner size="md" label={label} />
    </div>
  );
}
