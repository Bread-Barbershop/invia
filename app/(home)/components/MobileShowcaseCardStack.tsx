'use client';

import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
  type MotionValue,
} from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';

import { INVITATION_TEMPLATES } from '@/shared/data/invitationTemplates/catalog';
import { getShowcaseCardLabel } from '@/shared/data/showcaseCardLabel';
import InvitationTemplatePoster from '@/widgets/editor/preview/components/InvitationTemplatePoster';

import styles from './MobileHome.module.css';

const slots = [-2, -1, 0, 1, 2];
const positions = [-2, -1, -0.5, 0, 0.5, 1, 2];
const length = INVITATION_TEMPLATES.length;

function Cover({
  index,
  slot,
  progress,
  onOpen,
}: {
  index: number;
  slot: number;
  progress: MotionValue<number>;
  onOpen: (keyboard: boolean) => void;
}) {
  const template = INVITATION_TEMPLATES[index];
  const position = useTransform(progress, value => slot - value);
  // 두 장이 나란히 벌어진 순간 앞뒤 순서를 바꿔 겹치는 모서리가 튀지 않게 한다.
  const x = useTransform(position, positions, [
    '-12%',
    '-27%',
    '-52%',
    '0%',
    '52%',
    '27%',
    '12%',
  ]);
  const rotate = useTransform(position, positions, [-4, -8, -4, 0, 4, 8, 4]);
  const scale = useTransform(
    position,
    positions,
    [0.8, 0.88, 0.93, 1, 0.93, 0.88, 0.8]
  );
  const opacity = useTransform(position, [-2, -1, 0, 1, 2], [0, 1, 1, 1, 0]);
  const zIndex = useTransform(position, value =>
    Math.round(100 - Math.abs(value) * 40)
  );
  const active = slot === 0;

  return (
    <motion.button
      type="button"
      className={styles.cover}
      data-card-id={template.id}
      data-stack-position={slot}
      aria-label={`${getShowcaseCardLabel(template.id)} 미리보기`}
      aria-haspopup="dialog"
      aria-hidden={!active}
      tabIndex={active ? 0 : -1}
      onClick={event => onOpen(event.detail === 0)}
      style={{
        x,
        rotate,
        scale,
        opacity,
        zIndex,
        pointerEvents: Math.abs(slot) <= 1 ? 'auto' : 'none',
      }}
    >
      <InvitationTemplatePoster
        template={template}
        sizes="(max-width: 560px) 55vw, 300px"
      />
    </motion.button>
  );
}

export function MobileShowcaseCardStack({
  onChange,
  onPreview,
}: {
  onChange: (index: number) => void;
  onPreview: (id: string) => void;
}) {
  const [index, setIndex] = useState(0);
  const progress = useMotionValue(0);
  const reduce = useReducedMotion();
  const track = useRef<HTMLDivElement>(null);
  const dragged = useRef(false);
  const moving = useRef(false);
  const width = useRef(1);
  const followFocus = useRef(false);

  useLayoutEffect(() => {
    progress.set(0);
    moving.current = false;
    if (followFocus.current) {
      track.current
        ?.querySelector<HTMLButtonElement>('[data-stack-position="0"]')
        ?.focus({ preventScroll: true });
      followFocus.current = false;
    }
  }, [index, progress]);

  useEffect(() => () => progress.stop(), [progress]);

  function settle(step: -1 | 0 | 1) {
    if (moving.current) return;
    moving.current = true;
    // 손을 뗀 순간부터 제작 링크는 다음 표지를 가리키고, 애니메이션이 끝나면 카드 순서를 맞춘다.
    const target = (index + step + length) % length;
    if (step) onChange(target);
    const finish = () => {
      if (step) {
        followFocus.current = Boolean(
          track.current?.contains(document.activeElement)
        );
        setIndex(target);
      } else moving.current = false;
    };
    if (reduce) {
      progress.set(0);
      finish();
      return;
    }
    animate(progress, step, {
      duration: step ? 0.5 : 0.3,
      ease: [0.22, 0.72, 0.25, 1],
      onComplete: finish,
    });
  }

  return (
    <div
      className={styles.stage}
      role="group"
      aria-label="대표 초대장 디자인"
      onKeyDown={event => {
        if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
        event.preventDefault();
        settle(event.key === 'ArrowLeft' ? -1 : 1);
      }}
    >
      <motion.div
        ref={track}
        className={styles.stack}
        onPointerDownCapture={() => {
          dragged.current = false;
          width.current = track.current?.clientWidth || 1;
        }}
        onPanStart={() => {
          dragged.current = true;
        }}
        onPan={(_, info) => {
          if (!moving.current && !reduce)
            progress.set(
              Math.max(-1, Math.min(1, -info.offset.x / width.current))
            );
        }}
        onPanEnd={(event, info) => {
          if (event.type === 'pointercancel') return settle(0);
          const { x, y } = info.offset;
          const farEnough =
            Math.abs(x) >= width.current * 0.28 ||
            (Math.abs(x) > 14 && Math.abs(info.velocity.x) > 420);
          settle(farEnough && Math.abs(x) > Math.abs(y) ? (x < 0 ? 1 : -1) : 0);
        }}
      >
        {slots.map(slot => {
          const id = (index + slot + length) % length;
          return (
            <Cover
              key={INVITATION_TEMPLATES[id].id}
              slot={slot}
              index={id}
              progress={progress}
              onOpen={keyboard => {
                if (moving.current || (!keyboard && dragged.current)) return;
                if (slot === 0) onPreview(INVITATION_TEMPLATES[index].id);
                else settle(slot < 0 ? -1 : 1);
              }}
            />
          );
        })}
      </motion.div>
      <button
        type="button"
        aria-label="이전 쇼케이스 카드"
        className={styles.previous}
        onClick={() => settle(-1)}
      >
        <ChevronLeft size={19} aria-hidden="true" />
      </button>
      <button
        type="button"
        aria-label="다음 쇼케이스 카드"
        className={styles.next}
        onClick={() => settle(1)}
      >
        <ChevronRight size={19} aria-hidden="true" />
      </button>
    </div>
  );
}
