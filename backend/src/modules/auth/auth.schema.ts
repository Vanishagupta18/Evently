import { z } from 'zod';

const email = z.string('Email is required').trim().toLowerCase().pipe(z.email('Enter a valid email address'));

// zod strips unknown keys, so a client-supplied "role" never reaches the service.
export const registerSchema = z.object({
  name: z.string('Name is required').trim().min(1, 'Name is required').max(100, 'Name is too long'),
  email,
  password: z
    .string('Password is required')
    .min(8, 'Password must be at least 8 characters')
    // bcrypt silently ignores everything after 72 bytes.
    .refine((value) => Buffer.byteLength(value) <= 72, 'Password is too long'),
});

export const loginSchema = z.object({
  email,
  password: z.string('Password is required').min(1, 'Password is required'),
});
