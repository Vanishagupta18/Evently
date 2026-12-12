import type { Session } from './types';

const KEY = 'evently.session';

/** The token lives in localStorage so a reload keeps the user signed in. */
export const sessionStore = {
  read(): Session | null {
    try {
      return JSON.parse(localStorage.getItem(KEY) ?? 'null');
    } catch {
      return null;
    }
  },
  write(session: Session | null) {
    if (session) localStorage.setItem(KEY, JSON.stringify(session));
    else localStorage.removeItem(KEY);
  },
};
