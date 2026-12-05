'use client';

import { Images } from 'lucide-react';
import { useState } from 'react';

import {
  INVITATION_OPENING_OPTIONS,
  INVITATION_OPENINGS,
  isAdvancedOpening,
  type AdvancedOpening,
  type InvitationOpening,
} from '@/shared/utils/invitationOpenings';

const allOpenings = INVITATION_OPENING_OPTIONS.flatMap(({ value }) =>
  isAdvancedOpening(value) ? [value] : []
);

export function OpeningScenePicker({
  selected,
  openings = allOpenings,
  onChoose,
}: {
  selected: InvitationOpening;
  openings?: readonly AdvancedOpening[];
  onChoose: (opening: AdvancedOpening) => void;
}) {
  const [expanded, setExpanded] = useState(false);

  return (
    <details
      className="rounded-lg border border-border-divider"
      onToggle={event => setExpanded(event.currentTarget.open)}
    >
      <summary className="flex min-h-10 cursor-pointer list-none items-center gap-2 px-3 text-xs font-semibold text-text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary [&::-webkit-details-marker]:hidden">
        <Images size={15} aria-hidden="true" />
        장면으로 고르기
      </summary>
      {expanded && (
        <div className="px-3 pb-3">
          <div
            className="grid max-h-72 grid-cols-3 gap-2 overflow-y-auto overscroll-contain p-0.5"
            role="group"
            aria-label="오프닝 장면"
          >
            {openings.map(opening => (
              <button
                key={opening}
                type="button"
                aria-pressed={selected === opening}
                onClick={() => onChoose(opening)}
                className="flex min-w-0 flex-col rounded-md border border-border-divider bg-white text-left hover:border-neutral-500 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-primary aria-pressed:border-neutral-900 aria-pressed:bg-[#f5f1ec]"
              >
                {/* These WebP stills come from the production opening renderers. */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={`/images/openings/${opening}.webp`}
                  alt=""
                  width={160}
                  height={206}
                  loading="lazy"
                  decoding="async"
                  className="block aspect-[160/206] w-full rounded-t-[5px] bg-[#f1ece5] object-cover"
                />
                <span className="px-1.5 py-1.5 text-[11px] leading-tight text-text-primary">
                  {INVITATION_OPENINGS[opening].label}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}
    </details>
  );
}
