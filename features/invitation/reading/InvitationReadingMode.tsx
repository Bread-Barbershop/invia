'use client';

import { cn } from '@/shared/utils/cn';

import styles from './InvitationReadingMode.module.css';

import type { ReactNode } from 'react';

export function ReadingModeToolbar({
  children,
  phoneFrame = false,
}: {
  children: ReactNode;
  phoneFrame?: boolean;
}) {
  return (
    <div
      role="group"
      aria-label="초대장 보기 설정"
      className={cn(styles.toolbar, phoneFrame && styles.phoneToolbar)}
    >
      {children}
    </div>
  );
}

export function ReadingModeToggle({
  large,
  onToggle,
}: {
  large: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={large}
      onClick={onToggle}
      className={styles.control}
    >
      <span className={styles.pill}>
        <span className={styles.glyph} aria-hidden="true">
          가<sup>{large ? '−' : '+'}</sup>
        </span>
        {large ? '기본 글씨' : '큰 글씨'}
      </span>
    </button>
  );
}
