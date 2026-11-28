const { z } = require('zod');

const SLOT_VALUES = ['MORNING', 'AFTER_BREAKFAST', 'AFTER_LUNCH', 'AFTER_DINNER'];

const readingBodySchema = z.object({
  date: z
    .string({ required_error: 'Date is required.' })
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format.'),
  slot: z.enum(SLOT_VALUES, {
    errorMap: () => ({ message: 'Please select a valid time slot.' }),
  }),
  value: z.preprocess(
    (val) => {
      if (val === '' || val === null || val === undefined) return undefined;
      if (typeof val === 'string' && val.trim() !== '') {
        const n = Number(val);
        return Number.isNaN(n) ? val : n;
      }
      return val;
    },
    z
      .number({
        required_error: 'Please enter a glucose value.',
        invalid_type_error: 'Please enter a glucose value.',
      })
      .int('Value must be a whole number.')
      .min(40, 'Value must be between 40 and 600 mg/dl.')
      .max(600, 'Value must be between 40 and 600 mg/dl.')
  ),
});

const readingQuerySchema = z.object({
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format.')
    .optional(),
  month: z
    .string()
    .regex(/^\d{4}-\d{2}$/, 'Month must be in YYYY-MM format.')
    .optional(),
  page: z
    .string()
    .regex(/^\d+$/)
    .transform(Number)
    .pipe(z.number().int().min(1))
    .optional(),
  limit: z
    .string()
    .regex(/^\d+$/)
    .transform(Number)
    .pipe(z.number().int().min(1).max(100))
    .optional(),
});

const reportQuerySchema = z.object({
  date: z
    .string({ required_error: 'Date is required.' })
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format.'),
});

module.exports = {
  readingBodySchema,
  readingQuerySchema,
  reportQuerySchema,
  SLOT_VALUES,
};
