'use client';

import { ChevronDown, Play, RotateCcw } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';

import { InvitationVisualEffects } from '@/components/organisms/visualEffects/VisualEffectsPreview';
import {
  SHOWCASE_CATEGORY_LABELS,
  type ShowcaseInvitation,
} from '@/shared/data/showcaseInvitations';
import { showcaseOpeningSample } from '@/shared/data/showcaseOpeningSamples';
import { showcaseStampCrop } from '@/shared/data/showcaseOpeningStampCrops';
import { DEFAULT_SHOWCASE_COUPLE } from '@/shared/data/showcaseSections';
import {
  AMBIENT_EFFECT_OPTIONS,
  resolveInvitationEffects,
  type AmbientEffect,
} from '@/shared/utils/invitationEffects';
import {
  INVITATION_OPENINGS,
  OPENING_GROUPS,
  POSTAL_OPENING_OCCASIONS,
  type InvitationOpening,
} from '@/shared/utils/invitationOpenings';

import { SHOWCASE_AMBIENT_ATTRIBUTE } from './showcaseAmbientPreview';

import type { MouseEvent, ReactNode, RefObject } from 'react';

const galleryGroupPreference: Partial<Record<InvitationOpening, string>> = {
  cinematic: 'photo',
  crayonDiary: 'party',
  floatingBalloons: 'party',
  verticalLetter: 'traditional',
};

const galleryOpeningGroups = OPENING_GROUPS.map(group => ({
  ...group,
  openings: group.openings.filter(opening => {
    const category =
      galleryGroupPreference[opening] ??
      OPENING_GROUPS.find(candidate => candidate.openings.includes(opening))
        ?.id;
    return category === group.id;
  }),
})).filter(group => group.openings.length > 0);

const galleryAmbientGroups = Array.from(
  new Set(
    AMBIENT_EFFECT_OPTIONS.flatMap(option =>
      'group' in option ? [option.group] : []
    )
  )
);

const OPENING_OCCASIONS = {
  ...SHOWCASE_CATEGORY_LABELS,
  wedding: '결혼식',
  birthday: '생일 잔치',
  firstBirthday: '첫돌 잔치',
  bridalShower: '브라이덜 샤워',
  yearEnd: '송년·신년 모임',
};

function EffectSelect({
  label,
  value,
  disabled,
  onChange,
  children,
}: {
  label: string;
  value: string;
  disabled: boolean;
  onChange: (value: string) => void;
  children: ReactNode;
}) {
  return (
    <label className="relative flex min-h-11 min-w-0 flex-1 items-center justify-center gap-1.5 rounded-lg text-[12px] font-semibold has-[:enabled]:hover:bg-black/5 has-[:focus-visible]:outline-2 has-[:disabled]:text-black/45 min-[800px]:min-h-9">
      {label}
      <ChevronDown size={14} aria-hidden="true" />
      <select
        className="animated-select showcase-effect-select absolute inset-0 h-full w-full cursor-pointer font-pretendard text-[16px] font-normal opacity-0 disabled:cursor-default min-[800px]:text-[12px] [&::picker(select)]:min-w-50 [&::picker(select)]:p-1"
        value={value}
        disabled={disabled}
        onChange={event => onChange(event.currentTarget.value)}
      >
        {children}
      </select>
    </label>
  );
}

export default function ShowcaseGalleryEffects({
  children,
  design,
  iframeRef,
}: {
  children: ReactNode;
  design: ShowcaseInvitation;
  iframeRef: RefObject<HTMLIFrameElement | null>;
}) {
  const sample = showcaseOpeningSample(design.id);
  const recommendedOpening = sample.opening;
  const [opening, setOpening] = useState<InvitationOpening>(
    recommendedOpening ?? 'envelope'
  );
  const [playedOpening, setPlayedOpening] = useState<InvitationOpening>();
  const [previewing, setPreviewing] = useState(false);
  const [ambient, setAmbient] = useState<AmbientEffect | ''>('');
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
  const coupleNames = couple
    ? [
        couple.groom ?? DEFAULT_SHOWCASE_COUPLE.groom,
        couple.bride ?? DEFAULT_SHOWCASE_COUPLE.bride,
      ]
    : [];
  const names =
    sample?.posterNames ??
    [...coupleNames, child?.name].filter((name): name is string =>
      Boolean(name)
    );
  const personalEvent = [
    'wedding',
    'firstBirthday',
    'birthday',
    'bridalShower',
  ].some(type => type === design.type);
  const posterTitle =
    sample?.posterTitle ??
    (names.join(' · ') ||
      (postal || !personalEvent
        ? organizer?.organizer || design.heading
        : undefined));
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
    return () => {
      frame?.removeEventListener('load', syncAmbientPreview);
      const root = frame?.contentDocument?.documentElement;
      root?.removeAttribute(SHOWCASE_AMBIENT_ATTRIBUTE);
    };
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
        <div className="flex min-w-0 flex-1 items-center rounded-lg bg-white text-text-plain ring-1 ring-inset ring-black/12">
          <EffectSelect
            label="오프닝"
            value={opening}
            disabled={previewing}
            onChange={value => setOpening(value as InvitationOpening)}
          >
            {(['direct', 'envelope'] as const).map(value => (
              <option key={value} value={value}>
                {INVITATION_OPENINGS[value].label}
              </option>
            ))}
            {galleryOpeningGroups.map(group => (
              <optgroup key={group.id} label={group.label}>
                {group.openings.map(value => (
                  <option key={value} value={value}>
                    {INVITATION_OPENINGS[value].label}
                    {value === recommendedOpening ||
                    (value === 'memoryCollage' && !!sample.photoUrls?.length)
                      ? ' · 추천'
                      : ''}
                  </option>
                ))}
              </optgroup>
            ))}
          </EffectSelect>
          <span aria-hidden="true" className="h-4 w-px shrink-0 bg-black/15" />
          <EffectSelect
            label="배경"
            value={ambient}
            disabled={previewing}
            onChange={value => setAmbient(value as AmbientEffect | '')}
          >
            <option value="">템플릿 기본</option>
            <option value="none">없음</option>
            {galleryAmbientGroups.map(group => (
              <optgroup key={group} label={group}>
                {AMBIENT_EFFECT_OPTIONS.filter(
                  option => 'group' in option && option.group === group
                ).map(({ value, label }) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </optgroup>
            ))}
          </EffectSelect>
        </div>
        <button
          type="button"
          ref={playButtonRef}
          aria-disabled={opening === 'direct' || previewing}
          className="flex min-h-11 w-24 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-bg-plain px-2.5 text-[12px] font-semibold whitespace-nowrap text-white hover:bg-[#202020] focus-visible:outline-2 focus-visible:outline-offset-2 aria-disabled:cursor-default aria-disabled:bg-black/8 aria-disabled:text-black/45 min-[800px]:min-h-9"
          onClick={playOpening}
        >
          <PlayIcon size={14} aria-hidden="true" />
          {replay ? '다시 보기' : '재생하기'}
        </button>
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
                openingColor: isOfficialSample ? sample.color : undefined,
                ambientEffect: ambient || undefined,
                ambientPhase: 'opening',
              },
              []
            )}
            scope="frame"
            contentRef={contentRef}
            backgroundColor={design.palette[0]}
            posterUrl={sample.posterUrl}
            posterTitle={posterTitle}
            posterNames={names.length ? names : undefined}
            posterOccasion={posterOccasion}
            posterDate={sample?.posterDate ?? design.date}
            posterEventType={design.type}
            posterPhotoCrop={sample?.posterPhotoCrop}
            stampCrop={postal ? showcaseStampCrop(design.id) : undefined}
            photoUrl={postal ? undefined : sample?.photoUrl}
            photoUrls={
              opening === 'memoryCollage' ? sample.photoUrls : undefined
            }
            galleryPreview={isOfficialSample}
            onOpeningComplete={completeOpening}
          />
        )}
      </div>
    </div>
  );
}
