'use client';

import { Play, RotateCcw, Sparkles } from 'lucide-react';
import { useCallback, useEffect, useId, useRef, useState } from 'react';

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
  applyInvitationMotionPreset,
  INVITATION_MOTION_PRESETS,
  normalizeInvitationMotionPreset,
  type InvitationMotionPresetId,
} from '@/shared/utils/invitationMotionPresets';
import {
  INVITATION_OPENINGS,
  OPENING_GROUPS,
  POSTAL_OPENING_OCCASIONS,
  type InvitationOpening,
} from '@/shared/utils/invitationOpenings';

import {
  SHOWCASE_AMBIENT_ATTRIBUTE,
  SHOWCASE_AMBIENT_MOTION_ATTRIBUTE,
} from './showcaseAmbientPreview';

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
  const effectOptionsId = useId();
  const [effectOptionsOpen, setEffectOptionsOpen] = useState(false);
  const [signature, setSignature] = useState<InvitationMotionPresetId | ''>('');
  const signatureSettings =
    signature && applyInvitationMotionPreset(signature, undefined, design.type);
  const ambientMotion =
    signatureSettings && signatureSettings.ambientEffect === ambient
      ? signatureSettings.ambientMotion
      : undefined;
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
      if (ambientMotion)
        root?.setAttribute(
          SHOWCASE_AMBIENT_MOTION_ATTRIBUTE,
          JSON.stringify(ambientMotion)
        );
      else root?.removeAttribute(SHOWCASE_AMBIENT_MOTION_ATTRIBUTE);
    }
    syncAmbientPreview();
    frame?.addEventListener('load', syncAmbientPreview);
    return () => {
      frame?.removeEventListener('load', syncAmbientPreview);
      const root = frame?.contentDocument?.documentElement;
      root?.removeAttribute(SHOWCASE_AMBIENT_ATTRIBUTE);
      root?.removeAttribute(SHOWCASE_AMBIENT_MOTION_ATTRIBUTE);
    };
  }, [ambient, ambientMotion, iframeRef]);

  function changeSignature(value: string) {
    const id = normalizeInvitationMotionPreset(value);
    setSignature(id ?? '');
    const preset =
      id && applyInvitationMotionPreset(id, undefined, design.type);
    if (!preset) {
      setOpening(recommendedOpening ?? 'envelope');
      setAmbient('');
      return;
    }
    setOpening(preset.opening ?? 'envelope');
    setAmbient(
      preset.ambientEffect === 'blocks' ? '' : (preset.ambientEffect ?? '')
    );
  }

  function playOpening(event: MouseEvent<HTMLButtonElement>) {
    if (opening === 'direct' || previewing) return;
    setEffectOptionsOpen(false);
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
          onChange={event => {
            setSignature('');
            setOpening(event.currentTarget.value as InvitationOpening);
          }}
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
            aria-controls={effectOptionsId}
            aria-expanded={effectOptionsOpen}
            onClick={() => setEffectOptionsOpen(open => !open)}
            className="flex min-h-11 min-w-11 cursor-pointer items-center justify-center gap-1 rounded-lg px-2 text-[12px] font-semibold whitespace-nowrap text-black/70 hover:bg-black/5 focus-visible:outline-2 focus-visible:outline-offset-2 min-[800px]:min-h-9"
          >
            <Sparkles
              size={14}
              aria-hidden="true"
              className="max-[359px]:hidden"
            />
            배경·조합
          </button>
          <div
            id={effectOptionsId}
            data-open={effectOptionsOpen}
            aria-hidden={!effectOptionsOpen}
            inert={!effectOptionsOpen}
            className="dropdown-panel absolute right-0 top-full mt-1 grid w-48 gap-3 rounded-xl border border-black/10 bg-[#F5F4F0] p-3 text-[12px] font-semibold shadow-lg"
          >
            <label className="grid gap-1.5">
              시그니처 조합
              <select
                className="animated-select min-h-11 w-full cursor-pointer rounded-lg border border-black/12 bg-white px-2 focus-visible:outline-2 min-[800px]:min-h-9"
                value={signature}
                disabled={previewing}
                onChange={event => changeSignature(event.currentTarget.value)}
              >
                <option value="">직접 선택</option>
                {INVITATION_MOTION_PRESETS.map(({ id, label }) => (
                  <option key={id} value={id}>
                    {label}
                  </option>
                ))}
              </select>
            </label>
            <label className="grid gap-1.5">
              배경 효과
              <select
                className="animated-select min-h-11 w-full cursor-pointer rounded-lg border border-black/12 bg-white px-2 focus-visible:outline-2 min-[800px]:min-h-9"
                value={ambient}
                disabled={previewing}
                onChange={event => {
                  setSignature('');
                  setAmbient(event.currentTarget.value as AmbientEffect | '');
                }}
              >
                <option value="">템플릿 기본</option>
                <option value="none">효과 없음</option>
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
              </select>
            </label>
          </div>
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
                ...(signatureSettings || {}),
                opening,
                openingColor: signatureSettings
                  ? signatureSettings.openingColor
                  : isOfficialSample
                    ? sample.color
                    : undefined,
                ambientEffect: ambient || undefined,
                ambientMotion,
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
