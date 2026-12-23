'use client';

import { Play, RotateCcw } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';

import { Selector } from '@/components/molecules/selector/Selector';
import { InvitationVisualEffects } from '@/components/organisms/visualEffects/VisualEffectsPreview';
import {
  SHOWCASE_CATEGORY_LABELS,
  type ShowcaseInvitation,
} from '@/shared/data/showcaseInvitations';
import { showcaseOpeningSample } from '@/shared/data/showcaseOpeningSamples';
import { showcaseStampCrop } from '@/shared/data/showcaseOpeningStampCrops';
import { showcaseEventDate } from '@/shared/data/showcaseSchedule';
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
import styles from './ShowcasePreview.module.css';
import { useShowcaseScroll } from './useShowcaseScroll';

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

type EffectOption<T extends string> = {
  label: string;
  value: T;
  group?: string;
};

const galleryAmbientOptions: EffectOption<AmbientEffect | ''>[] = [
  { value: '', label: '템플릿 기본' },
  { value: 'none', label: '없음' },
  ...galleryAmbientGroups.flatMap(group =>
    AMBIENT_EFFECT_OPTIONS.filter(
      option => 'group' in option && option.group === group
    ).map(({ value, label }) => ({ value, label, group }))
  ),
];

function EffectSelect<T extends string>({
  label,
  value,
  disabled,
  onChange,
  options,
}: {
  label: string;
  value: T;
  disabled: boolean;
  onChange: (value: T) => void;
  options: readonly EffectOption<T>[];
}) {
  return (
    <Selector
      ariaLabel={label}
      compactLabel={label}
      className="min-w-0 flex-1"
      options={options}
      selected={options.find(option => option.value === value) ?? null}
      disabled={disabled}
      onSelect={option => onChange(option.value)}
    />
  );
}

export default function ShowcaseGalleryEffects({
  children,
  design,
  iframeRef,
}: {
  children: (onOpen: () => void) => ReactNode;
  design: ShowcaseInvitation;
  iframeRef: RefObject<HTMLIFrameElement | null>;
}) {
  const eventDate = showcaseEventDate();
  const sample = showcaseOpeningSample(design.id, eventDate);
  const recommendedOpening = sample.opening;
  const [opening, setOpening] = useState<InvitationOpening>(
    recommendedOpening ?? 'envelope'
  );
  const [playedOpening, setPlayedOpening] = useState<InvitationOpening>();
  const [previewing, setPreviewing] = useState(false);
  // 초대장이 열리기 전에는 도구를 자리만 남기고 숨긴다.
  const [ready, setReady] = useState(false);
  const [ambient, setAmbient] = useState<AmbientEffect | ''>('');
  const stageRef = useRef<HTMLDivElement>(null);
  useShowcaseScroll(iframeRef, stageRef);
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
  const openingOptions: EffectOption<InvitationOpening>[] = [
    ...(['direct', 'envelope'] as const).map(value => ({
      value,
      label: INVITATION_OPENINGS[value].label,
    })),
    ...galleryOpeningGroups.flatMap(group =>
      group.openings.map(value => ({
        value,
        group: group.label,
        label:
          INVITATION_OPENINGS[value].label +
          (value === recommendedOpening ||
          (value === 'memoryCollage' && !!sample.photoUrls?.length)
            ? ' · 추천'
            : ''),
      }))
    ),
  ];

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
    <div
      className={`flex h-full w-full max-w-[430px] flex-col shadow-[0_4px_32px_#0000000d] min-[800px]:rounded-t-[18px] ${ready ? 'bg-[#F5F4F0]' : 'bg-[#FAF9F6]'}`}
    >
      <div
        role="group"
        aria-label="초대장 효과 체험"
        inert={!ready}
        className={`${styles.effects} relative z-10 flex shrink-0 items-center gap-1.5 border-b border-black/8 px-2 py-1 min-[800px]:px-3`}
      >
        <div className="flex min-w-0 flex-1 items-center rounded-lg bg-white text-text-plain ring-1 ring-inset ring-black/12">
          <EffectSelect
            label="오프닝"
            value={opening}
            disabled={previewing}
            onChange={setOpening}
            options={openingOptions}
          />
          <span aria-hidden="true" className="h-4 w-px shrink-0 bg-black/15" />
          <EffectSelect
            label="배경"
            value={ambient}
            disabled={previewing}
            onChange={setAmbient}
            options={galleryAmbientOptions}
          />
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
      <div
        ref={stageRef}
        className="relative isolate min-h-0 flex-1 min-[800px]:overflow-hidden"
      >
        <div
          ref={contentRef}
          className={`${styles.content} min-[800px]:h-full`}
        >
          {children(() => setReady(true))}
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
            posterDate={sample?.posterDate ?? eventDate}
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
