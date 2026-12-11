'use client';

import { CircleSlash } from 'lucide-react';

import { cn } from '@/shared/utils/cn';
import {
  INVITATION_OPENING_OPTIONS,
  INVITATION_OPENINGS,
  type InvitationOpening,
} from '@/shared/utils/invitationOpenings';

import styles from './OpeningScenePicker.module.css';

const artworkClassName = 'h-full min-h-0 w-full rounded-[5px] bg-bg-sub';
const allOpenings = INVITATION_OPENING_OPTIONS.map(({ value }) => value);

export function OpeningScenePicker({
  selected,
  openings = allOpenings,
  onChoose,
}: {
  selected: InvitationOpening;
  openings?: readonly InvitationOpening[];
  onChoose: (opening: InvitationOpening) => void;
}) {
  return (
    <div className={styles.picker}>
      <div className={styles.grid} role="group" aria-label="오프닝 장면">
        {openings.map(opening => (
          <button
            key={opening}
            type="button"
            aria-pressed={selected === opening}
            onClick={() => onChoose(opening)}
            className={cn(
              styles.card,
              'min-w-0 cursor-pointer rounded-md border-border-divider bg-bg-base text-left hover:border-text-secondary focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary aria-pressed:border-primary aria-pressed:bg-bg-sub'
            )}
          >
            {opening === 'direct' ? (
              <span
                className={cn(
                  artworkClassName,
                  'grid place-items-center text-text-secondary'
                )}
              >
                <CircleSlash size={22} aria-hidden="true" />
              </span>
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={`/images/openings/${opening}.webp`}
                alt=""
                width={160}
                height={206}
                loading="lazy"
                decoding="async"
                className={cn(artworkClassName, 'block object-contain')}
              />
            )}
            <span
              className="min-w-0 truncate self-center px-1 text-[11px] leading-tight text-text-primary"
              title={INVITATION_OPENINGS[opening].label}
            >
              {INVITATION_OPENINGS[opening].label}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
