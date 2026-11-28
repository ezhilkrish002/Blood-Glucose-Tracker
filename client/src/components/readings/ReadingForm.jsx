import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import Input from '../common/Input';
import Select from '../common/Select';
import Button from '../common/Button';
import { SLOT_OPTIONS } from '../../constants/slots';
import { todayISO, isFutureDateString } from '../../utils/date';

export default function ReadingForm({
  initialValues,
  onSubmit,
  onCancel,
  loading = false,
  serverErrors = [],
}) {
  const {
    register,
    handleSubmit,
    setError,
    clearErrors,
    formState: { errors, isValid },
  } = useForm({
    mode: 'onChange',
    defaultValues: {
      date: initialValues?.date || todayISO(),
      slot: initialValues?.slot || 'MORNING',
      value: initialValues?.value ?? '',
    },
  });

  useEffect(() => {
    clearErrors();
    serverErrors.forEach((err) => {
      if (err.field) {
        setError(err.field, { type: 'server', message: err.message });
      }
    });
  }, [serverErrors, setError, clearErrors]);

  const submit = (values) => {
    onSubmit({
      date: values.date,
      slot: values.slot,
      value: Number(values.value),
    });
  };

  return (
    <form onSubmit={handleSubmit(submit)} className="space-y-4" noValidate>
      <Input
        label="Date"
        type="date"
        max={todayISO()}
        error={errors.date?.message}
        {...register('date', {
          required: 'Date is required.',
          validate: (v) => !isFutureDateString(v) || 'Date cannot be in the future.',
        })}
      />

      <Select
        label="Time slot"
        error={errors.slot?.message}
        {...register('slot', { required: 'Please select a time slot.' })}
      >
        {SLOT_OPTIONS.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </Select>

      <div className="relative">
        <Input
          label="Glucose value"
          type="number"
          inputMode="numeric"
          step="1"
          min="40"
          max="600"
          placeholder="e.g. 110"
          error={errors.value?.message}
          {...register('value', {
            required: 'Please enter a glucose value.',
            validate: (v) => {
              if (v === '' || v === null || v === undefined) {
                return 'Please enter a glucose value.';
              }
              const n = Number(v);
              if (!Number.isInteger(n)) {
                return 'Value must be a whole number.';
              }
              if (n < 40 || n > 600) {
                return 'Value must be between 40 and 600 mg/dl.';
              }
              return true;
            },
          })}
        />
        <span className="pointer-events-none absolute right-3.5 top-[38px] text-xs text-muted">
          mg/dL
        </span>
      </div>

      <div className="flex justify-end gap-2 pt-2">
        <Button type="button" variant="ghost" onClick={onCancel} disabled={loading}>
          Cancel
        </Button>
        <Button type="submit" loading={loading} disabled={!isValid}>
          {initialValues?.id ? 'Save changes' : 'Save reading'}
        </Button>
      </div>
    </form>
  );
}
