export default function Input({
  label,
  error,
  hint,
  id,
  className = '',
  inputClassName = '',
  ...props
}) {
  const inputId = id || props.name;

  return (
    <div className={`${className || 'space-y-1.5'}`}>
      {label && (
        <label htmlFor={inputId} className="block text-sm font-medium text-text">
          {label}
        </label>
      )}
      <input
        id={inputId}
        className={
          inputClassName
            ? `${inputClassName} ${error ? 'border-danger' : 'border-border'}`
            : `w-full rounded-xl border bg-surface px-3.5 py-2.5 text-text placeholder:text-muted/70 outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20 ${
                error ? 'border-danger' : 'border-border'
              }`
        }
        {...props}
      />
      {error && <p className="text-sm text-danger">{error}</p>}
      {!error && hint && <p className="text-xs text-muted">{hint}</p>}
    </div>
  );
}
