'use client';

import { Play, RotateCcw, Sparkles } from 'lucide-react';
import { useCallback, useEffect, useId, useRef, useState } from 'react';

import {
  InvitationVisualEffects,
  type InvitationOpeningPoster,
} from '@/components/organisms/visualEffects/VisualEffectsPreview';
import {
  SHOWCASE_CATEGORY_LABELS,
  type ShowcaseInvitation,
} from '@/shared/data/showcaseInvitations';
import { showcaseStampCrop } from '@/shared/data/showcaseOpeningStampCrops';
import { getShowcaseOriginalTemplate } from '@/shared/data/showcaseOriginalTemplates';
import { DEFAULT_SHOWCASE_COUPLE } from '@/shared/data/showcaseSections';
import {
  AMBIENT_EFFECT_OPTIONS,
  resolveInvitationEffects,
  type AmbientEffect,
} from '@/shared/utils/invitationEffects';
import {
  INVITATION_OPENING_OPTIONS,
  POSTAL_OPENING_OCCASIONS,
  type AdvancedOpening,
  type InvitationOpening,
} from '@/shared/utils/invitationOpenings';

import { SHOWCASE_AMBIENT_ATTRIBUTE } from './showcaseAmbientPreview';

import type { MouseEvent, ReactNode, RefObject } from 'react';

const OPENING_SAMPLES: Partial<
  Record<
    string,
    InvitationOpeningPoster & { opening: AdvancedOpening; color?: string }
  >
> = {
  'showcase-1': {
    opening: 'polaroid',
    posterNames: ['MIN SUNG', 'AH HYUN'],
    posterDate: '17.03.2026',
    posterPhotoCrop: {
      x: 32 / 375,
      y: 185 / 812,
      width: 311 / 375,
      height: 311 / 812,
    },
  },
  'showcase-2': {
    opening: 'handwriting',
    color: '#ffffff',
    posterNames: ['박민성', '김아현'],
    posterOccasion: 'Wedding Day',
    posterDate: '2026.03.03',
    posterPhotoCrop: {
      x: 20 / 375,
      y: 104 / 812,
      width: 335 / 375,
      height: 595 / 812,
    },
  },
  'showcase-3': {
    opening: 'dreamBlur',
    posterTitle: 'MINSUNG PARK & AHHYUN KIM',
    posterOccasion: 'Wedding Day',
    posterDate: 'August 11, 2026',
    photoUrl: '/templates/artwork/wedding_03-photo.webp',
  },
  'showcase-25': {
    opening: 'gift',
    // firstBirthday_03.webp의 750 × 1624 표지 안에 있는 사진 영역입니다.
    posterPhotoCrop: {
      x: 99 / 750,
      y: 480 / 1624,
      width: 552 / 750,
      height: 605 / 1624,
    },
  },
  'showcase-31': {
    opening: 'birthdayPost',
    posterNames: ['민준'],
    posterOccasion: '첫돌 우체국',
    posterDate: '2027.05.15',
    posterPhotoCrop: {
      x: 59 / 375,
      y: 233 / 812,
      width: 257 / 375,
      height: 250 / 812,
    },
  },
  'showcase-44': { opening: 'ribbon', posterTitle: '민서와 지훈' },
};

const OPENING_OCCASIONS = {
  ...SHOWCASE_CATEGORY_LABELS,
  wedding: '결혼식',
  birthday: '생일 잔치',
  firstBirthday: '첫돌 잔치',
  bridalShower: '브라이덜 샤워',
  yearEnd: '송년·신년 모임',
};

export default function ShowcaseGalleryEffects({
  children,
  design,
  iframeRef,
}: {
  children: ReactNode;
  design: ShowcaseInvitation;
  iframeRef: RefObject<HTMLIFrameElement | null>;
}) {
  const sample = OPENING_SAMPLES[design.id];
  const recommendedOpening = sample?.opening;
  const [opening, setOpening] = useState<InvitationOpening>(
    recommendedOpening ?? 'envelope'
  );
  const [playedOpening, setPlayedOpening] = useState<InvitationOpening>();
  const [previewing, setPreviewing] = useState(false);
  const [ambient, setAmbient] = useState<AmbientEffect | ''>('');
  const ambientPickerId = useId();
  const [ambientPickerOpen, setAmbientPickerOpen] = useState(false);
  const contentRef = useRef<HTMLDivElement>(null);
  const playButtonRef = useRef<HTMLButtonElement>(null);
  const completeOpening = useCallback(() => {
    setPreviewing(false);
    playButtonRef.current?.focus({ preventScroll: true });
  }, []);
  const replay = playedOpening === opening;
  const PlayIcon = replay ? RotateCcw : Play;
  const couple = design.sections.find(
    section => section.component === 'coupleIntroduction'
  );
  const child = design.sections.find(
    section => section.component === 'myChild'
  );
  const organizer = design.sections.find(
    section => section.component === 'organizerInformation'
  );
  const postal = opening === 'birthdayPost';
  const coupleNames =
    postal && couple
      ? [
          couple.groom ?? DEFAULT_SHOWCASE_COUPLE.groom,
          couple.bride ?? DEFAULT_SHOWCASE_COUPLE.bride,
        ]
      : [couple?.groom, couple?.bride];
  const names =
    sample?.posterNames ??
    [...coupleNames, child?.name].filter((name): name is string =>
      Boolean(name)
    );
  const posterTitle =
    sample?.posterTitle ??
    (names.join(' · ') ||
      (postal ? organizer?.organizer || design.heading : design.name));
  const posterOccasion =
    postal && sample?.opening !== 'birthdayPost'
      ? POSTAL_OPENING_OCCASIONS[design.type]
      : (sample?.posterOccasion ??
        (design.type === 'wedding' && opening === 'ribbon'
          ? '결혼식에 초대합니다'
          : (OPENING_OCCASIONS[design.type] ?? '초대합니다')));
  const isOfficialSample = opening === recommendedOpening;

  useEffect(() => {
    const frame = iframeRef.current;
    function syncAmbientPreview() {
      const root = frame?.contentDocument?.documentElement;
      if (ambient) root?.setAttribute(SHOWCASE_AMBIENT_ATTRIBUTE, ambient);
      else root?.removeAttribute(SHOWCASE_AMBIENT_ATTRIBUTE);
    }
    syncAmbientPreview();
    frame?.addEventListener('load', syncAmbientPreview);
    return () => frame?.removeEventListener('load', syncAmbientPreview);
  }, [ambient, iframeRef]);

  function playOpening(event: MouseEvent<HTMLButtonElement>) {
    if (opening === 'direct' || previewing) return;
    event.currentTarget.focus({ preventScroll: true });
    iframeRef.current?.contentDocument?.scrollingElement?.scrollTo({
      top: 0,
      behavior: 'instant',
    });
    setPlayedOpening(opening);
    setPreviewing(true);
  }

  return (
    <div className="flex h-full w-full max-w-[430px] flex-col bg-[#F5F4F0] shadow-[0_4px_32px_#0000000d] min-[800px]:rounded-t-[18px]">
      <div
        role="group"
        aria-label="초대장 효과 체험"
        className="relative z-10 flex shrink-0 items-center gap-1.5 border-b border-black/8 px-2 py-1 min-[800px]:px-3"
      >
        <select
          aria-label="오프닝 효과"
          className="animated-select min-h-11 min-w-0 flex-1 cursor-pointer rounded-lg border border-black/12 bg-white px-2 text-[12px] font-semibold text-text-plain focus-visible:outline-2 disabled:cursor-default min-[800px]:min-h-9"
          value={opening}
          disabled={previewing}
          onChange={event =>
            setOpening(event.currentTarget.value as InvitationOpening)
          }
        >
          {INVITATION_OPENING_OPTIONS.map(({ value, label }) => (
            <option key={value} value={value}>
              {label}
              {value === recommendedOpening ? ' · 추천' : ''}
            </option>
          ))}
        </select>
        <button
          type="button"
          ref={playButtonRef}
          aria-disabled={opening === 'direct' || previewing}
          className="flex min-h-11 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-bg-plain px-2.5 text-[12px] font-semibold whitespace-nowrap text-white hover:bg-[#202020] focus-visible:outline-2 focus-visible:outline-offset-2 aria-disabled:cursor-default aria-disabled:bg-black/8 aria-disabled:text-black/45 min-[800px]:min-h-9"
          onClick={playOpening}
        >
          <PlayIcon
            size={14}
            aria-hidden="true"
            className="max-[359px]:hidden"
          />
          {replay ? '다시 보기' : '오프닝 체험'}
        </button>
        <div className="relative shrink-0">
          <button
            type="button"
            aria-controls={ambientPickerId}
            aria-expanded={ambientPickerOpen}
            onClick={() => setAmbientPickerOpen(open => !open)}
            className="flex min-h-11 min-w-11 cursor-pointer items-center justify-center gap-1 rounded-lg px-2 text-[12px] font-semibold whitespace-nowrap text-black/70 hover:bg-black/5 focus-visible:outline-2 focus-visible:outline-offset-2 min-[800px]:min-h-9"
          >
            <Sparkles
              size={14}
              aria-hidden="true"
              className="max-[359px]:hidden"
            />
            배경
          </button>
          <label
            id={ambientPickerId}
            data-open={ambientPickerOpen}
            aria-hidden={!ambientPickerOpen}
            inert={!ambientPickerOpen}
            className="dropdown-panel absolute right-0 top-full mt-1 grid w-44 gap-2 rounded-xl border border-black/10 bg-[#F5F4F0] p-3 text-[12px] font-semibold shadow-lg"
          >
            배경 효과
            <select
              className="animated-select min-h-11 w-full cursor-pointer rounded-lg border border-black/12 bg-white px-2 focus-visible:outline-2 min-[800px]:min-h-9"
              value={ambient}
              onChange={event =>
                setAmbient(event.currentTarget.value as AmbientEffect | '')
              }
            >
              <option value="">템플릿 기본</option>
              {AMBIENT_EFFECT_OPTIONS.map(({ value, label }) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>
      <div className="relative isolate min-h-0 flex-1 overflow-hidden">
        <div ref={contentRef} className="h-full">
          {children}
        </div>
        {previewing && (
          <InvitationVisualEffects
            effects={resolveInvitationEffects(
              {
                opening,
                openingColor: isOfficialSample ? sample?.color : undefined,
              },
              []
            )}
            scope="frame"
            contentRef={contentRef}
            backgroundColor={design.palette[0]}
            posterUrl={getShowcaseOriginalTemplate(design.id)?.thumbnailUrl}
            posterTitle={posterTitle}
            posterNames={names.length ? names : undefined}
            posterOccasion={posterOccasion}
            posterDate={sample?.posterDate ?? design.date}
            posterEventType={postal ? design.type : undefined}
            posterPhotoCrop={sample?.posterPhotoCrop}
            stampCrop={postal ? showcaseStampCrop(design.id) : undefined}
            photoUrl={postal ? undefined : sample?.photoUrl}
            galleryPreview={isOfficialSample}
            onOpeningComplete={completeOpening}
          />
        )}
      </div>
    </div>
  );
}
