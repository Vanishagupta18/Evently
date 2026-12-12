import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { SESSION_EXPIRED } from '../api/client';
import { sessionStore } from '../api/session';
import type { Session, User } from '../api/types';

interface Auth {
  user: User | null;
  signIn: (session: Session) => void;
  signOut: () => void;
}

const AuthContext = createContext<Auth | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState(sessionStore.read);

  const value = useMemo<Auth>(() => {
    const store = (next: Session | null) => {
      sessionStore.write(next);
      setSession(next);
    };
    return { user: session?.user ?? null, signIn: store, signOut: () => store(null) };
  }, [session]);

  useEffect(() => {
    window.addEventListener(SESSION_EXPIRED, value.signOut);
    return () => window.removeEventListener(SESSION_EXPIRED, value.signOut);
  }, [value]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): Auth {
  const auth = useContext(AuthContext);
  if (!auth) throw new Error('useAuth must be used inside AuthProvider');
  return auth;
}
