'use client';

import { createContext, useContext, type ReactNode } from 'react';

import type { BulkData } from '@/shared/types/block';

const InvitationStyleContext = createContext<{
  titleData: BulkData;
  bodyData: BulkData;
  largeText?: boolean;
} | null>(null);

export function InvitationStyleProvider({
  titleData,
  bodyData,
  largeText,
  children,
}: {
  titleData: BulkData;
  bodyData: BulkData;
  largeText?: boolean;
  children: ReactNode;
}) {
  return (
    <InvitationStyleContext.Provider value={{ titleData, bodyData, largeText }}>
      {children}
    </InvitationStyleContext.Provider>
  );
}

export function useInvitationStyleContext() {
  return useContext(InvitationStyleContext);
}
