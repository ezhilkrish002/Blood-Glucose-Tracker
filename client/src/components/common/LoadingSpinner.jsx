export default function LoadingSpinner({ label = 'Loading...' }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-16" role="status">
      <span className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-r-transparent" />
      <span className="text-sm text-muted">{label}</span>
    </div>
  );
}
