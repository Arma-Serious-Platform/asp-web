'use client';

import type { User } from '@/shared/sdk/types';
import { observer } from 'mobx-react-lite';
import { useEffect, useRef } from 'react';

import { createRequestSession, RequestSessionContext, session, type SessionState } from './session.state';

export const SessionProvider = observer(
  ({ children, initialUser }: { children: React.ReactNode; initialUser: User | null }) => {
    const requestSessionRef = useRef<SessionState | null>(null);

    if (!requestSessionRef.current) {
      requestSessionRef.current = createRequestSession();
      requestSessionRef.current.hydrate(initialUser);
    }

    useEffect(() => {
      session.hydrate(initialUser);
    }, [initialUser]);

    useEffect(() => {
      void session.boot();
    }, []);

    return <RequestSessionContext value={requestSessionRef.current}>{children}</RequestSessionContext>;
  },
);
