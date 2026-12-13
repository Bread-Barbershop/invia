'use client';

import { autoUpdate } from '@floating-ui/dom';
import { ChevronDown } from 'lucide-react';
import {
  type KeyboardEvent,
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';

import {
  selectorListClass,
  selectorOptionClass,
  selectorTriggerClass,
} from '@/components/molecules/selector/Selector.style';
import CheckIcon from '@/shared/assets/icons/check.svg';
import type { EditorBlock, InvitationType } from '@/shared/types/block';
import { cn } from '@/shared/utils/cn';
import { clampFloatingValue } from '@/shared/utils/floatingPosition';
import { openingEventType } from '@/shared/utils/invitationOpeningPoster';
import { OPENING_MESSAGE_MAX_LENGTH } from '@/shared/utils/invitationOpenings';
import { OPENING_PHRASES } from '@/shared/utils/openingCustomization';

const eventLabels: Record<InvitationType, string> = {
  wedding: '결혼식',
  firstBirthday: '돌잔치',
  birthday: '생일',
  bridalShower: '브라이덜 샤워',
  homeParty: '홈파티',
  seminar: '세미나',
  exhibition: '전시·팝업',
  yearEnd: '송년·신년',
  etc: '기타',
};
const viewportGap = 12;
const maxMenuHeight = 288;

type PhraseOption = { value: string; label: string; id: string };

export function OpeningPhraseCombobox({
  blocks,
  value,
  onChange,
}: {
  blocks: readonly EditorBlock[];
  value: string;
  onChange: (phrase: string) => void;
}) {
  const id = useId();
  const listId = `${id}-list`;
  const fieldRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const composing = useRef(false);
  // Keep the preedit text in the input until the IME commits the phrase.
  const [compositionDraft, setCompositionDraft] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [activeId, setActiveId] = useState<string>();
  const [opensAbove, setOpensAbove] = useState(false);
  const eventType = openingEventType(blocks);
  const groups = Object.entries(OPENING_PHRASES)
    .sort(([a], [b]) => Number(b === eventType) - Number(a === eventType))
    .map(([category, phrases]) => ({
      category,
      label: `${eventLabels[category as InvitationType]}${category === eventType ? ' · 추천' : ''}`,
      options: (phrases ?? []).map((phrase, index) => ({
        id: `${listId}-${category}-${index}`,
        label: phrase,
        value: phrase,
      })),
    }));
  const defaultOption = {
    id: `${listId}-default`,
    label: '기본 문구 사용',
    value: '',
  };
  const options = [defaultOption, ...groups.flatMap(group => group.options)];
  const activeIndex = options.findIndex(option => option.id === activeId);
  const activeOption = options[activeIndex];

  const closeList = useCallback(() => {
    setOpen(false);
    setActiveId(undefined);
  }, []);

  useLayoutEffect(() => {
    const field = fieldRef.current;
    const list = listRef.current;
    if (!open || !field || !list) return;
    list.showPopover?.();
    return autoUpdate(field, list, () => {
      const rect = field.getBoundingClientRect();
      const { top, bottom } = rect;
      const width = Math.min(rect.width, window.innerWidth - 2 * viewportGap);
      const roomAbove = top - viewportGap;
      const roomBelow = window.innerHeight - bottom - viewportGap;
      const above =
        roomBelow < Math.min(list.scrollHeight, maxMenuHeight) &&
        roomAbove > roomBelow;
      list.style.top = above ? 'auto' : `${bottom}px`;
      list.style.bottom = above ? `${window.innerHeight - top}px` : 'auto';
      list.style.left = `${clampFloatingValue(rect.left, viewportGap, window.innerWidth - width - viewportGap)}px`;
      list.style.width = `${width}px`;
      list.style.maxHeight = `${Math.max(0, Math.min(maxMenuHeight, above ? roomAbove : roomBelow))}px`;
      setOpensAbove(above);
    });
  }, [open]);

  useEffect(() => {
    if (!open) return;
    function dismissOutside(event: PointerEvent) {
      if (
        event.target instanceof Node &&
        !fieldRef.current?.contains(event.target) &&
        !listRef.current?.contains(event.target)
      ) {
        closeList();
      }
    }
    document.addEventListener('pointerdown', dismissOutside, true);
    return () =>
      document.removeEventListener('pointerdown', dismissOutside, true);
  }, [closeList, open]);

  function updatePhrase(next: string) {
    const message = next.slice(0, OPENING_MESSAGE_MAX_LENGTH);
    if (message !== value) onChange(message);
  }

  function selectPhrase(option: PhraseOption) {
    if (composing.current) return;
    updatePhrase(option.value);
    closeList();
    inputRef.current?.focus({ preventScroll: true });
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (
      composing.current ||
      event.nativeEvent.isComposing ||
      event.nativeEvent.keyCode === 229
    ) {
      return;
    }
    if (event.key === 'Tab') {
      closeList();
      return;
    }
    if (event.key === 'Escape' && open) {
      event.preventDefault();
      event.stopPropagation();
      closeList();
      return;
    }
    if (event.key === 'Enter' && open) {
      event.preventDefault();
      if (activeOption) selectPhrase(activeOption);
      else closeList();
      return;
    }
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
    if (event.ctrlKey || event.metaKey || event.shiftKey) return;

    event.preventDefault();
    const lastIndex = options.length - 1;
    const direction = event.key === 'ArrowDown' ? 1 : -1;
    const startIndex = direction === 1 ? -1 : options.length;
    const index = activeIndex === -1 ? startIndex : activeIndex;
    const nextIndex = clampFloatingValue(index + direction, 0, lastIndex);
    setOpen(true);
    setActiveId(options[nextIndex].id);
  }

  useEffect(() => {
    if (!activeId) return;
    document.getElementById(activeId)?.scrollIntoView?.({ block: 'nearest' });
  }, [activeId]);

  function renderOption(option: PhraseOption) {
    const selected = option.value === value;
    return (
      <div
        key={option.id}
        id={option.id}
        role="option"
        aria-selected={selected}
        className={cn(
          selectorOptionClass,
          option.id === activeId && 'bg-bg-sub',
          'hover:bg-bg-sub'
        )}
        onMouseDown={event => event.preventDefault()}
        onClick={() => selectPhrase(option)}
      >
        <span
          aria-hidden="true"
          className={cn(
            'flex-center w-6 shrink-0 pl-2',
            !selected && 'invisible'
          )}
        >
          <CheckIcon width={12} height={12} />
        </span>
        <span className="min-w-0 py-1 leading-5">{option.label}</span>
      </div>
    );
  }

  return (
    <div className="flex w-full min-w-0 flex-col gap-1.5 text-xs font-medium text-text-secondary">
      <label id={`${id}-label`} htmlFor={id}>
        오프닝 문구
      </label>
      <div
        ref={fieldRef}
        className={cn(
          selectorTriggerClass,
          open && (opensAbove ? 'rounded-t-none' : 'rounded-b-none')
        )}
      >
        <input
          ref={inputRef}
          id={id}
          type="text"
          role="combobox"
          aria-autocomplete="none"
          aria-expanded={open}
          aria-controls={open ? listId : undefined}
          aria-activedescendant={open ? activeOption?.id : undefined}
          autoComplete="off"
          maxLength={OPENING_MESSAGE_MAX_LENGTH}
          value={compositionDraft ?? value}
          placeholder="오프닝에 표시할 문구를 입력해 주세요"
          className="h-full min-w-0 flex-1 select-text px-2 text-left font-normal text-text-primary outline-none"
          onClick={() => setOpen(true)}
          onBlur={event => {
            if (
              event.relatedTarget &&
              !fieldRef.current?.contains(event.relatedTarget) &&
              !listRef.current?.contains(event.relatedTarget)
            )
              closeList();
          }}
          onChange={event => {
            const next = event.currentTarget.value;
            setActiveId(undefined);
            if (composing.current) setCompositionDraft(next);
            else updatePhrase(next);
          }}
          onCompositionStart={event => {
            composing.current = true;
            setCompositionDraft(event.currentTarget.value);
            setActiveId(undefined);
          }}
          onCompositionEnd={event => {
            composing.current = false;
            setCompositionDraft(null);
            updatePhrase(event.currentTarget.value);
          }}
          onKeyDown={handleKeyDown}
        />
        <button
          type="button"
          tabIndex={-1}
          aria-label={open ? '추천 문구 닫기' : '추천 문구 보기'}
          className="flex-center h-full w-8 shrink-0 cursor-pointer text-text-primary"
          onMouseDown={event => event.preventDefault()}
          onClick={() => {
            inputRef.current?.focus({ preventScroll: true });
            if (open) closeList();
            else setOpen(true);
          }}
        >
          <ChevronDown
            size={12}
            aria-hidden="true"
            className={cn(
              'transition-transform motion-reduce:transition-none',
              open && 'rotate-180'
            )}
          />
        </button>
      </div>
      {open && (
        <div
          ref={listRef}
          id={listId}
          popover="manual"
          role="listbox"
          aria-labelledby={`${id}-label`}
          className={cn(
            selectorListClass,
            opensAbove
              ? 'rounded-b-none border-b-0'
              : 'rounded-t-none border-t-0'
          )}
        >
          {renderOption(defaultOption)}
          {groups.map(group => (
            <div key={group.category} role="group" aria-label={group.label}>
              <div
                aria-hidden="true"
                className="border-y border-border-neutral bg-bg-sub px-3 py-1.5 text-xs font-semibold text-text-secondary"
              >
                {group.label}
              </div>
              {group.options.map(renderOption)}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
