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

const readingQuerySchema = z
  .object({
    date: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format.')
      .optional(),
    month: z
      .string()
      .regex(/^\d{4}-\d{2}$/, 'Month must be in YYYY-MM format.')
      .optional(),
    from: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, 'From date must be in YYYY-MM-DD format.')
      .optional(),
    to: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, 'To date must be in YYYY-MM-DD format.')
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
  })
  .superRefine((data, ctx) => {
    if ((data.from && !data.to) || (!data.from && data.to)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Both from and to dates are required for a date range.',
        path: data.from ? ['to'] : ['from'],
      });
    }
    if (data.from && data.to && data.from > data.to) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'From date cannot be after to date.',
        path: ['from'],
      });
    }
  });

const reportQuerySchema = z.object({
  date: z
    .string({ required_error: 'Date is required.' })
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format.'),
});

const chartQuerySchema = z
  .object({
    date: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format.')
      .optional(),
    from: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, 'From date must be in YYYY-MM-DD format.')
      .optional(),
    to: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, 'To date must be in YYYY-MM-DD format.')
      .optional(),
  })
  .superRefine((data, ctx) => {
    const hasRange = Boolean(data.from || data.to);
    if (hasRange) {
      if (!data.from || !data.to) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Both from and to dates are required for a chart range.',
          path: data.from ? ['to'] : ['from'],
        });
      } else if (data.from > data.to) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'From date cannot be after to date.',
          path: ['from'],
        });
      }
    } else if (!data.date) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Provide date or a from/to range.',
        path: ['date'],
      });
    }
  });

module.exports = {
  readingBodySchema,
  readingQuerySchema,
  reportQuerySchema,
  chartQuerySchema,
  SLOT_VALUES,
};
