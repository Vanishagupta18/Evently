import type { z } from 'zod';
import { HttpError } from './http-error.js';

/** Parses untrusted input, reporting the first problem found for each field. */
export function validate<T extends z.ZodType>(schema: T, input: unknown): z.output<T> {
  const result = schema.safeParse(input ?? {});
  if (result.success) return result.data;

  const fields: Record<string, string> = {};
  for (const issue of result.error.issues) {
    fields[issue.path.join('.') || 'body'] ??= issue.message;
  }
  throw new HttpError(400, Object.values(fields)[0] ?? 'Invalid request', fields);
}
