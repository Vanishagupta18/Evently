import { HttpError } from './http-error.js';

export const MAX_INT = 2_147_483_647;

/** Route ids that cannot exist are simply "not found". */
export function parseId(raw: unknown, resource: string): number {
  const id = Number(raw);
  if (!/^\d+$/.test(String(raw)) || id < 1 || id > MAX_INT) {
    throw new HttpError(404, `${resource} not found`);
  }
  return id;
}
