import axios, { AxiosError } from 'axios';
import { sessionStore } from './session';

export const http = axios.create({ baseURL: `${import.meta.env.VITE_API_URL ?? ''}/api`, timeout: 15_000 });

export const SESSION_EXPIRED = 'evently:session-expired';

/** Carries the API's message and per-field messages to the UI. */
export class ApiError extends Error {
  constructor(
    message: string,
    readonly status?: number,
    readonly fields: Record<string, string> = {},
  ) {
    super(message);
  }
}

http.interceptors.request.use((config) => {
  const token = sessionStore.read()?.token;
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

http.interceptors.response.use(undefined, (error: AxiosError<{ error?: { message: string; fields?: Record<string, string> } }>) => {
  const status = error.response?.status;
  // A rejected login is not an expired session.
  if (status === 401 && !error.config?.url?.startsWith('/auth/')) window.dispatchEvent(new Event(SESSION_EXPIRED));

  const body = error.response?.data?.error;
  const fallback = error.response ? 'Something went wrong. Please try again.' : 'Cannot reach the server. Check your connection.';
  return Promise.reject(new ApiError(body?.message ?? fallback, status, body?.fields));
});
