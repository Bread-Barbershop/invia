'use client';

import { InvitationStyleProvider } from '@/shared/hooks/InvitationStyleContext';
import type { BulkData } from '@/shared/types/block';
import { cn } from '@/shared/utils/cn';

import styles from './InvitationReadingMode.module.css';
import { readingFontSize } from './readingFontSize';

import type { ComponentProps, ReactNode } from 'react';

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
  // 동작 이름만 쓰는 일반 버튼이다. 보이는 라벨('큰 글씨'/'기본 글씨')이
  // 다음 동작을 가리키므로 aria-pressed를 함께 주면 '기본 글씨, 눌림'처럼
  // 실제 크기와 반대 뜻으로 읽힌다. 접근성 이름은 보이는 라벨로 시작하게
  // 해 음성 명령(WCAG 2.5.3)으로도 조작할 수 있게 한다.
  return (
    <button
      type="button"
      aria-label={large ? '기본 글씨로 보기' : '큰 글씨로 보기'}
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

export function InvitationReadingBody({
  titleData,
  bodyData,
  largeText,
  className,
  ...divProps
}: ComponentProps<'div'> & {
  titleData: BulkData;
  bodyData: BulkData;
  largeText: boolean;
}) {
  return (
    <InvitationStyleProvider
      titleData={
        largeText
          ? { ...titleData, fontSize: readingFontSize(titleData.fontSize, 26) }
          : titleData
      }
      bodyData={
        largeText
          ? { ...bodyData, fontSize: readingFontSize(bodyData.fontSize, 20) }
          : bodyData
      }
      largeText={largeText}
    >
      <div
        {...divProps}
        className={cn(
          'flex flex-col',
          largeText && styles.largeBody,
          className
        )}
        data-invia-large-text={largeText || undefined}
      />
    </InvitationStyleProvider>
  );
}
