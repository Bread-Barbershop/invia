'use client';

import { createContext, useContext, type ReactNode } from 'react';

import type { BulkData } from '@/shared/types/block';

const InvitationStyleContext = createContext<{
  titleData: BulkData;
  bodyData: BulkData;
} | null>(null);

export function InvitationStyleProvider({
  titleData,
  bodyData,
  children,
}: {
  titleData: BulkData;
  bodyData: BulkData;
  children: ReactNode;
}) {
  return (
    <InvitationStyleContext.Provider value={{ titleData, bodyData }}>
      {children}
    </InvitationStyleContext.Provider>
  );
}

export function useInvitationStyleContext() {
  return useContext(InvitationStyleContext);
}
