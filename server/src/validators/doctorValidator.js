const { z } = require('zod');

const uuidSchema = z.string().uuid('Invalid patient id.');

const patientIdParamSchema = z.object({
  patientId: uuidSchema,
});

const searchPatientsQuerySchema = z.object({
  q: z.string().optional(),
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

module.exports = {
  patientIdParamSchema,
  searchPatientsQuerySchema,
};
