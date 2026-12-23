import { ArrowLeft, Check, Heart, Link2 } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';

import { copyClipboardText } from '@/shared/utils/copyClipboardText';

import styles from './GalleryPicks.module.css';
import { PICKS_PARAM } from './gallerySearchParams';

import type { GalleryPicks } from './useGalleryPicks';

export function PickButton({
  design,
  picks,
  onPoster = false,
}: {
  design: { id: string; name: string };
  picks: GalleryPicks;
  onPoster?: boolean;
}) {
  const active = picks.ids.has(design.id);
  return (
    <button
      type="button"
      className={styles.heart}
      data-poster={onPoster || undefined}
      aria-label={`${design.name} 마음에 담기`}
      aria-pressed={active}
      onClick={() => picks.toggle(design.id)}
    >
      <span>
        <Heart
          size={19}
          aria-hidden="true"
          strokeWidth={1.8}
          fill={active ? 'currentColor' : 'none'}
        />
      </span>
    </button>
  );
}

export function MyPicksLink({ count, href }: { count: number; href: string }) {
  return (
    <Link href={href} className={styles.link}>
      <Heart
        size={15}
        aria-hidden="true"
        fill={count ? 'currentColor' : 'none'}
      />
      마음에 담은 디자인
      {count > 0 && <strong key={count}>{count}</strong>}
    </Link>
  );
}

function CopyPicks({ ids }: { ids: string }) {
  const [result, setResult] = useState<'copied' | 'failed'>();
  const url = () => {
    const link = new URL('/gallery', window.location.origin);
    link.searchParams.set(PICKS_PARAM, ids);
    return link.href;
  };
  return (
    <div className={styles.copy}>
      <button
        type="button"
        onClick={async () => {
          try {
            await copyClipboardText(url());
            setResult('copied');
          } catch {
            setResult('failed');
          }
        }}
      >
        {result === 'copied' ? (
          <Check size={16} aria-hidden="true" />
        ) : (
          <Link2 size={16} aria-hidden="true" />
        )}
        {result === 'copied' ? '링크 복사됨' : '모음 링크 복사'}
      </button>
      <p aria-live="polite">
        {result === 'copied'
          ? '나에게 보낸 뒤 PC에서 열어 보세요.'
          : result === 'failed'
            ? '아래 주소를 길게 눌러 복사해 주세요.'
            : 'PC에서도 이 디자인들을 함께 볼 수 있어요.'}
      </p>
      {result === 'failed' && (
        <input
          aria-label="디자인 모음 주소"
          readOnly
          value={url()}
          onFocus={event => event.currentTarget.select()}
        />
      )}
    </div>
  );
}

export function PicksHeading({
  mine,
  ids,
  back,
  ready,
}: {
  mine: boolean;
  ids: string[];
  back: string;
  ready: boolean;
}) {
  const list = ids.join(',');
  return (
    <section className={styles.heading}>
      <Link href={back}>
        <ArrowLeft size={16} aria-hidden="true" />
        갤러리로
      </Link>
      <h1>
        {mine ? '마음에 담은 디자인' : '함께 고를 디자인'}{' '}
        {ready && <span>{ids.length}</span>}
      </h1>
      {!ready ? (
        <p>담은 디자인을 꺼내고 있어요.</p>
      ) : !ids.length ? (
        <p>
          {mine
            ? '표지를 누른 뒤 하트를 눌러 보세요. 이 기기에서 다시 모아볼 수 있어요.'
            : '이 링크에서 볼 수 있는 디자인이 없어요.'}
        </p>
      ) : mine ? (
        <CopyPicks key={list} ids={list} />
      ) : (
        <p>마음에 드는 표지에 하트를 누르면 이 기기에도 담을 수 있어요.</p>
      )}
    </section>
  );
}
