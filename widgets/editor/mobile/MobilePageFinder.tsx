import { ArrowDown, ArrowUp, Search, X } from 'lucide-react';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';

import type { EditorBlock } from '@/shared/types/block';
import { getBlockDisplayName } from '@/shared/utils/blockManagement';

import AddPageButton from '../preview/components/AddPageButton';

import styles from './mobileEditor.module.css';

export function pageInfo({ id, component, type, props }: EditorBlock) {
  const label = getBlockDisplayName(component, type);
  const title =
    props &&
    typeof props === 'object' &&
    'title' in props &&
    typeof props.title === 'string'
      ? props.title.trim()
      : '';
  return {
    id,
    label,
    caption: title && normalize(title) !== normalize(label) ? title : '',
  };
}

const normalize = (value: string) =>
  value.replace(/[\s・·/]/g, '').toLowerCase();

type Props = {
  pages: ReturnType<typeof pageInfo>[];
  onTarget: (id: string | null) => void;
};

export default function MobilePageFinder({ pages, onTarget }: Props) {
  const [query, setQuery] = useState<string | null>(null);
  const [index, setIndex] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const open = query !== null;
  const term = normalize(query ?? '');
  const matches = term
    ? pages.filter((item, i) =>
        /^\d+$/.test(term)
          ? Number(term) === i + 1
          : normalize(item.label + ' ' + item.caption).includes(term)
      )
    : [];
  const current = index < matches.length ? index : 0;
  const target = matches[current]?.id ?? null;
  useLayoutEffect(() => {
    onTarget(target);
  }, [onTarget, target]);

  useLayoutEffect(() => {
    if (open) input.current?.focus({ preventScroll: true });
  }, [open]);

  function close() {
    setQuery(null);
    requestAnimationFrame(() =>
      trigger.current?.focus({ preventScroll: true })
    );
  }
  useEffect(() => {
    if (!open) return;
    const back = (event: Event) => {
      if (
        document.querySelector(
          'dialog[open], [data-editor-popup-surface], [role="alertdialog"], [role="dialog"][aria-modal=true]'
        )
      )
        return;
      event.preventDefault();
      event.stopImmediatePropagation();
      close();
    };
    window.addEventListener('invia:editor-back', back, true);
    return () => window.removeEventListener('invia:editor-back', back, true);
  }, [open]);

  function step(delta: number) {
    if (matches.length > 1)
      setIndex((current + delta + matches.length) % matches.length);
  }

  return (
    <div
      className={styles.pageTools}
      onKeyDown={event => {
        if (open && event.key === 'Escape' && !event.nativeEvent.isComposing) {
          event.preventDefault();
          close();
        }
      }}
    >
      <div hidden={open} className={styles.pageAdd}>
        <AddPageButton />
        {pages.length >= 5 && (
          <button
            ref={trigger}
            type="button"
            aria-label="페이지 찾기"
            onClick={() => {
              setIndex(0);
              setQuery('');
            }}
          >
            <Search aria-hidden="true" size={19} />
          </button>
        )}
      </div>
      {open && (
        <div className={styles.pageFind} data-clarity-mask="true">
          <input
            ref={input}
            type="text"
            enterKeyHint="done"
            autoComplete="off"
            placeholder="번호, 이름, 제목"
            aria-label="페이지 찾기"
            value={query}
            onChange={e => {
              setIndex(0);
              setQuery(e.target.value);
            }}
            onKeyDown={event => {
              if (event.nativeEvent.isComposing) return;
              if (event.key === 'Enter') event.currentTarget.blur();
              if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
                event.preventDefault();
                step(event.key === 'ArrowUp' ? -1 : 1);
              }
            }}
          />
          <span role="status">
            {term
              ? target
                ? `${current + 1} / ${matches.length}`
                : '결과 없음'
              : ''}
          </span>
          {matches.length > 1 && (
            <>
              <button
                type="button"
                aria-label="앞에서 일치하는 페이지"
                onClick={() => step(-1)}
              >
                <ArrowUp size={17} />
              </button>
              <button
                type="button"
                aria-label="뒤에서 일치하는 페이지"
                onClick={() => step(1)}
              >
                <ArrowDown size={17} />
              </button>
            </>
          )}
          <button type="button" aria-label="페이지 찾기 닫기" onClick={close}>
            <X size={19} />
          </button>
        </div>
      )}
    </div>
  );
}
