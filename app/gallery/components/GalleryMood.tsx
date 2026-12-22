'use client';

import { Palette, X } from 'lucide-react';
import { useId, useMemo, useRef, useState } from 'react';

import { getInvitationTemplates } from '@/shared/data/invitationTemplates/catalog';
import { MOOD_TAG_ALIASES } from '@/shared/data/invitationTemplates/moodTags';
import { filterInvitationTemplates } from '@/shared/data/invitationTemplates/search';
import type { InvitationTemplate } from '@/shared/data/invitationTemplates/types';
import { useBackdropDismiss } from '@/shared/hooks/useBackdropDismiss';
import InvitationTemplatePoster from '@/widgets/editor/preview/components/InvitationTemplatePoster';

import { galleryCategoryLabel } from './galleryCategories';
import styles from './GalleryMood.module.css';

type Sample = {
  term: string;
  count: number;
  cover: InvitationTemplate;
};

// 실제 검색과 같은 기준으로 개수를 세고, 가능한 한 서로 다른 표지를 고른다.
export function moodSamples(category: string): Sample[] {
  const candidates = getInvitationTemplates(category);
  const covers = new Set<string>();
  const seen = new Set<string>();
  const samples: Sample[] = [];
  const terms = new Set([
    '로맨틱',
    '미니멀',
    '빈티지',
    '내추럴',
    '시크',
    '전통',
    ...Object.keys(MOOD_TAG_ALIASES),
  ]);
  for (const term of terms) {
    const result = filterInvitationTemplates(candidates, term);
    if (!result.length || result.length === candidates.length) continue;
    const ids = result.map(t => t.id).join(',');
    if (seen.has(ids)) continue;
    const cover = result.find(t => !covers.has(t.id)) ?? result[0];
    samples.push({ term, count: result.length, cover });
    covers.add(cover.id);
    seen.add(ids);
    if (samples.length === 6) break;
  }
  return samples;
}

interface Props {
  category: string;
  query: string;
  choose: (term: string) => void;
}

export default function GalleryMood({ category, query, choose }: Props) {
  const title = useId();
  const ref = useRef<HTMLDialogElement>(null);
  const [visited, setVisited] = useState<string>();
  const samples = useMemo(
    () => (visited === category ? moodSamples(category) : []),
    [category, visited]
  );
  const close = () => ref.current?.close();
  const backdrop = useBackdropDismiss<HTMLDialogElement>(
    close,
    'outside-dialog'
  );
  const select = (term: string) => {
    close();
    choose(term);
  };
  if (getInvitationTemplates(category).length < 2) return null;

  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        aria-label="분위기로 찾기"
        className={styles.opener}
        onClick={() => {
          setVisited(category);
          ref.current?.showModal();
        }}
      >
        <Palette aria-hidden="true" size={16} strokeWidth={1.7} />
        분위기
      </button>
      <dialog
        ref={ref}
        aria-labelledby={title}
        className={styles.dialog}
        {...backdrop}
      >
        <header>
          <div>
            <p>{galleryCategoryLabel(category) ?? '전체 디자인'}</p>
            <h2 id={title}>어떤 분위기가 좋으세요?</h2>
          </div>
          <button type="button" aria-label="분위기 선택 닫기" onClick={close}>
            <X aria-hidden="true" size={20} />
          </button>
        </header>
        <div className={styles.samples}>
          {samples.map(({ term, count, cover }) => (
            <button
              type="button"
              key={term}
              aria-pressed={term === query.trim()}
              onClick={() => select(term)}
            >
              <span
                aria-hidden="true"
                className={styles.cover}
                style={{ backgroundColor: cover.colors.background }}
              >
                <InvitationTemplatePoster template={cover} sizes="54px" />
              </span>
              <span>
                {term}
                <small>{count}개</small>
              </span>
            </button>
          ))}
        </div>
        {query.trim() && (
          <button
            type="button"
            className={styles.reset}
            onClick={() => select('')}
          >
            검색어 지우고 모두 보기
          </button>
        )}
      </dialog>
    </>
  );
}
