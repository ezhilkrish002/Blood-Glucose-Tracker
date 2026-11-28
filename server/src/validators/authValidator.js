const { z } = require('zod');

const registerSchema = z
  .object({
    name: z
      .string({ required_error: 'Name is required.' })
      .trim()
      .min(1, 'Name is required.')
      .max(100, 'Name must be 100 characters or fewer.'),
    email: z
      .string({ required_error: 'Email is required.' })
      .trim()
      .email('Please enter a valid email address.')
      .max(255, 'Email must be 255 characters or fewer.')
      .transform((v) => v.toLowerCase()),
    password: z
      .string({ required_error: 'Password is required.' })
      .min(8, 'Password must be at least 8 characters.'),
    confirmPassword: z.string({ required_error: 'Please confirm your password.' }),
    role: z
      .enum(['PATIENT', 'DOCTOR'], {
        errorMap: () => ({ message: 'Please select Patient or Doctor.' }),
      })
      .default('PATIENT'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match.',
    path: ['confirmPassword'],
  });

const loginSchema = z.object({
  email: z
    .string({ required_error: 'Email is required.' })
    .trim()
    .email('Please enter a valid email address.')
    .transform((v) => v.toLowerCase()),
  password: z.string({ required_error: 'Password is required.' }).min(1, 'Password is required.'),
});

module.exports = { registerSchema, loginSchema };
