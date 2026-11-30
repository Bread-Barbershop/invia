'use client';

import { createContext, useContext } from 'react';

export const SectionTitleColorContext = createContext<string | undefined>(
  undefined
);
export const useSectionTitleColor = () => useContext(SectionTitleColorContext);

export function resolveSectionTitleColor(value: unknown): string | undefined {
  return typeof value === 'string' && /^#[0-9a-f]{6}$/i.test(value)
    ? value
    : undefined;
}
