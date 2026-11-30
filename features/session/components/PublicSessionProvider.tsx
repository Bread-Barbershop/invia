'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';

import { fetchSessionState } from '@/features/session/hooks/fetchSessionState';

import type { ReactNode } from 'react';

type PublicSession = {
  isLoggedIn: boolean | null;
  failed: boolean;
  checkSession: () => Promise<boolean | null>;
  setSession: (value: boolean) => void;
};

const PublicSessionContext = createContext<PublicSession | null>(null);

export function PublicSessionProvider({ children }: { children: ReactNode }) {
  const parentSession = usePublicSession();
  if (parentSession) return children;
  return <PublicSessionLookup>{children}</PublicSessionLookup>;
}

function PublicSessionLookup({ children }: { children: ReactNode }) {
  const [isLoggedIn, setIsLoggedIn] = useState<boolean | null>(null);
  const [failed, setFailed] = useState(false);
  const current = useRef<boolean | null>(null);
  const generation = useRef(0);
  const pending = useRef<Promise<boolean | null> | null>(null);

  const setSession = useCallback((value: boolean) => {
    generation.current += 1;
    pending.current = null;
    current.current = value;
    setIsLoggedIn(value);
    setFailed(false);
  }, []);

  const checkSession = useCallback(() => {
    if (pending.current) return pending.current;
    const requestGeneration = generation.current;
    const request = fetchSessionState()
      .then(value => {
        if (generation.current === requestGeneration) {
          current.current = value;
          setIsLoggedIn(value);
          setFailed(false);
        }
        return current.current;
      })
      .catch(error => {
        console.error(error);
        if (generation.current === requestGeneration) {
          setFailed(true);
          return null;
        }
        return current.current;
      });
    void request.finally(() => {
      if (pending.current === request) pending.current = null;
    });
    pending.current = request;
    return request;
  }, []);

  useEffect(() => {
    void checkSession();
  }, [checkSession]);

  return (
    <PublicSessionContext.Provider
      value={{ isLoggedIn, failed, checkSession, setSession }}
    >
      {children}
    </PublicSessionContext.Provider>
  );
}

export function usePublicSession() {
  return useContext(PublicSessionContext);
}
