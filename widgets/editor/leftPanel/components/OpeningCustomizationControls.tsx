'use client';

import { useState } from 'react';

import { useResolvedImageSource } from '@/shared/hooks/useResolvedImageSource';
import type { EditorBlock, InvitationType } from '@/shared/types/block';
import {
  openingEventType,
  openingGalleryPhotos,
  openingPosterPhotoCrop,
} from '@/shared/utils/invitationOpeningPoster';
import type {
  AdvancedOpening,
  OpeningPosterCrop,
} from '@/shared/utils/invitationOpenings';
import {
  OPENING_FONTS,
  OPENING_PHRASES,
  openingCustomizationCapabilities,
  type OpeningCustomization,
  type OpeningTextStyle,
} from '@/shared/utils/openingCustomization';
import { useOptionalFabricActionsContext } from '@/widgets/mainPoster/context/FabricContext';

import { OpeningStampCropDialog } from './OpeningStampCropDialog';

const field =
  'flex min-w-0 flex-col gap-1.5 text-xs font-medium text-text-secondary';
const input =
  'h-9 min-w-0 rounded-lg border border-border-divider bg-white px-2 text-sm text-text-primary';
const fullPhoto: OpeningPosterCrop = { x: 0, y: 0, width: 1, height: 1 };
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

function SelectField<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value?: T;
  options: ReadonlyArray<readonly [T, string]>;
  onChange: (value?: T) => void;
}) {
  return (
    <label className={field}>
      {label}
      <select
        className={input}
        value={value ?? ''}
        onChange={event =>
          onChange(options.find(([key]) => key === event.target.value)?.[0])
        }
      >
        <option value="">기본</option>
        {options.map(([key, name]) => (
          <option key={key} value={key}>
            {name}
          </option>
        ))}
      </select>
    </label>
  );
}

function NumericField({
  label,
  value,
  min,
  max,
  step = 1,
  onChange,
}: {
  label: string;
  value?: number;
  min: number;
  max: number;
  step?: number;
  onChange: (value?: number) => void;
}) {
  return (
    <label className={field}>
      {label}
      <input
        className={input}
        type="number"
        value={value ?? ''}
        placeholder="기본"
        min={min}
        max={max}
        step={step}
        onChange={event => {
          const value = event.currentTarget.valueAsNumber;
          onChange(Number.isFinite(value) ? value : undefined);
        }}
      />
    </label>
  );
}

export function OpeningPhraseSelect({
  blocks,
  onApply,
}: {
  blocks: readonly EditorBlock[];
  onApply: (phrase: string) => void;
}) {
  const type = openingEventType(blocks);
  const categories = Object.entries(OPENING_PHRASES);
  const ordered = type
    ? [
        ...categories.filter(([category]) => category === type),
        ...categories.filter(([category]) => category !== type),
      ]
    : categories;
  return (
    <label className={field}>
      문구 프리셋
      <select
        className={input}
        value=""
        onChange={event => {
          if (event.currentTarget.value) onApply(event.currentTarget.value);
        }}
      >
        <option value="">문구 선택</option>
        {ordered.map(([category, phrases]) => (
          <optgroup
            key={category}
            label={`${eventLabels[category as InvitationType]}${category === type ? ' · 추천' : ''}`}
          >
            {phrases?.map(phrase => (
              <option value={phrase} key={phrase}>
                {phrase}
              </option>
            ))}
          </optgroup>
        ))}
      </select>
    </label>
  );
}

export function OpeningCustomizationControls({
  opening,
  blocks,
  configuration = {},
  onChange,
}: {
  opening: AdvancedOpening;
  blocks: readonly EditorBlock[];
  configuration?: OpeningCustomization;
  onChange: (value: OpeningCustomization) => void;
}) {
  const capabilities = openingCustomizationCapabilities(opening);
  const fabric = useOptionalFabricActionsContext();
  const [editingPhoto, setEditingPhoto] = useState<{
    src?: string;
    photoArea?: OpeningPosterCrop;
  }>();
  const gallery = capabilities.galleryPhotos
    ? openingGalleryPhotos({ blocks })
    : [];
  const selectedIndex = gallery.findIndex(
    ({ selection }) =>
      selection.blockId === configuration.photoSelection?.blockId &&
      selection.index === configuration.photoSelection?.index
  );
  const selected = gallery[Math.max(0, selectedIndex)];
  const galleryUrl = useResolvedImageSource(
    configuration.photoSource === 'gallery' ? selected?.source : undefined
  );

  function change(next: Partial<OpeningCustomization>) {
    onChange({ ...configuration, ...next });
  }
  function updateTextStyle(style: Partial<OpeningTextStyle>) {
    change({ textStyle: { ...configuration.textStyle, ...style } });
  }
  function editPhoto() {
    if (configuration.photoSource === 'gallery') {
      setEditingPhoto({ src: galleryUrl ?? undefined, photoArea: fullPhoto });
      return;
    }
    const poster = fabric?.exportCanvasPreview()?.dataUrl;
    const objects = poster
      ? fabric?.exportIntersectedJSON()?.objects
      : undefined;
    setEditingPhoto({
      src: poster,
      photoArea: objects && openingPosterPhotoCrop(objects),
    });
  }
  const textStyle = configuration.textStyle;
  const photoOptions = [
    ['cover', '표지 사진'],
    ...(gallery.length ? ([['gallery', '본문 사진']] as const) : []),
    ['none', '사진 숨김'],
  ] as const;

  return (
    <details className="rounded-lg border border-border-divider px-3">
      <summary className="min-h-10 cursor-pointer py-2 text-xs font-semibold text-text-primary">
        오프닝 세부 설정
      </summary>
      <div className="grid gap-3 pb-3">
        <div className="flex flex-wrap gap-x-3 gap-y-2 text-xs text-text-secondary">
          <label>
            <input
              type="checkbox"
              className="mr-1 accent-text-primary"
              checked={configuration.showNames !== false}
              onChange={event => change({ showNames: event.target.checked })}
            />
            이름 표시
          </label>
          <label>
            <input
              type="checkbox"
              className="mr-1 accent-text-primary"
              checked={configuration.showDate !== false}
              onChange={event => change({ showDate: event.target.checked })}
            />
            날짜 표시
          </label>
          <label>
            <input
              type="checkbox"
              className="mr-1 accent-text-primary"
              checked={configuration.skipOnRevisit === true}
              onChange={event =>
                change({ skipOnRevisit: event.target.checked })
              }
            />
            재방문 시 생략
          </label>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <SelectField
            label="재생 시작"
            value={configuration.trigger}
            options={[
              ['auto', '자동'],
              ['tap', '눌러서 시작'],
            ]}
            onChange={trigger => change({ trigger })}
          />
          <NumericField
            label="재생 시간 (초)"
            value={configuration.duration}
            min={1}
            max={5}
            step={0.1}
            onChange={duration => change({ duration })}
          />
        </div>
        <SelectField
          label="본문 전환"
          value={configuration.transition}
          options={[
            ['fade', '페이드'],
            ['zoom', '살짝 확대'],
            ['cut', '바로 전환'],
          ]}
          onChange={transition => change({ transition })}
        />
        {capabilities.typography && (
          <>
            <label className={field}>
              보조 문구
              <input
                className={input}
                maxLength={100}
                value={configuration.subtitle ?? ''}
                onChange={event => change({ subtitle: event.target.value })}
              />
            </label>
            <SelectField
              label="글꼴"
              value={textStyle?.fontFamily}
              options={OPENING_FONTS.map(font => [font, font] as const)}
              onChange={fontFamily => updateTextStyle({ fontFamily })}
            />
            <div className="grid grid-cols-2 gap-2">
              <NumericField
                label="글자 크기"
                value={textStyle?.fontSize}
                min={28}
                max={96}
                onChange={fontSize => updateTextStyle({ fontSize })}
              />
              {opening !== 'verticalLetter' && (
                <NumericField
                  label="글자 자간"
                  value={textStyle?.letterSpacing}
                  min={-2}
                  max={14}
                  onChange={letterSpacing => updateTextStyle({ letterSpacing })}
                />
              )}
              <NumericField
                label="줄 간격"
                value={textStyle?.lineHeight}
                min={0.9}
                max={2}
                step={0.05}
                onChange={lineHeight => updateTextStyle({ lineHeight })}
              />
              {capabilities.textAlignment && (
                <SelectField
                  label="텍스트 정렬"
                  value={textStyle?.align}
                  options={[
                    ['left', '왼쪽'],
                    ['center', '가운데'],
                    ['right', '오른쪽'],
                  ]}
                  onChange={align => updateTextStyle({ align })}
                />
              )}
            </div>
            <label className="flex items-center justify-between text-xs font-medium text-text-secondary">
              글자 색상
              <input
                type="color"
                className="h-7 w-12"
                value={textStyle?.color ?? '#402e25'}
                onChange={event =>
                  updateTextStyle({ color: event.target.value })
                }
              />
            </label>
          </>
        )}
        {capabilities.textEntrance && (
          <SelectField
            label="글자 등장 방식"
            value={textStyle?.entrance}
            options={[
              ['fade', '페이드'],
              ['reveal', '가림막 열기'],
              ['scene', '효과 고유 모션'],
            ]}
            onChange={entrance => updateTextStyle({ entrance })}
          />
        )}
        {opening === 'typewriter' && (
          <NumericField
            label="글자 등장 간격 (ms)"
            value={textStyle?.characterInterval}
            min={18}
            max={140}
            onChange={characterInterval =>
              updateTextStyle({ characterInterval })
            }
          />
        )}
        {capabilities.background && (
          <div className="grid grid-cols-2 gap-2">
            <label className={field}>
              배경색
              <input
                type="color"
                className="h-9 w-full"
                value={configuration.backgroundColor ?? '#f7f0e5'}
                onChange={event =>
                  change({ backgroundColor: event.target.value })
                }
              />
            </label>
            <SelectField
              label="배경 질감"
              value={configuration.texture}
              options={[
                ['paper', '종이'],
                ['linen', '리넨'],
                ['none', '없음'],
              ]}
              onChange={texture => change({ texture })}
            />
          </div>
        )}
        {capabilities.photos && (
          <SelectField
            label="대표 사진"
            value={configuration.photoSource}
            options={photoOptions}
            onChange={photoSource =>
              change({
                photoSource,
                photoSelection: undefined,
                photoCrop: undefined,
              })
            }
          />
        )}
        {configuration.photoSource === 'gallery' && gallery.length > 0 && (
          <label className={field}>
            사용할 본문 사진
            <select
              className={input}
              value={Math.max(0, selectedIndex)}
              onChange={event =>
                change({
                  photoSelection:
                    gallery[Number(event.target.value)]?.selection,
                  photoCrop: undefined,
                })
              }
            >
              {gallery.map(({ selection }, index) => (
                <option
                  key={`${selection.blockId}:${selection.index}`}
                  value={index}
                >
                  사진 {index + 1}
                </option>
              ))}
            </select>
          </label>
        )}
        {capabilities.photos &&
          configuration.photoSource !== 'none' &&
          opening !== 'birthdayPost' && (
            <button
              type="button"
              onClick={editPhoto}
              aria-haspopup="dialog"
              className="min-h-9 rounded-md border border-border-divider px-2 text-xs text-text-primary hover:bg-bg-sub"
              disabled={configuration.photoSource === 'gallery' && !galleryUrl}
            >
              대표 사진 영역 조정
            </button>
          )}
        {opening === 'waxSeal' && (
          <label className={field}>
            씰 문자
            <input
              className={input}
              maxLength={4}
              value={configuration.sealText ?? ''}
              onChange={event => change({ sealText: event.target.value })}
            />
          </label>
        )}
        {opening === 'filmProjector' && (
          <label className="text-xs text-text-secondary">
            <input
              type="checkbox"
              className="mr-1 accent-text-primary"
              checked={configuration.filmCountdown !== false}
              onChange={event =>
                change({ filmCountdown: event.target.checked })
              }
            />
            필름 카운트다운
          </label>
        )}
        {Object.keys(configuration).some(key => key !== 'enabled') && (
          <button
            type="button"
            className="min-h-8 justify-self-end text-xs text-text-secondary underline"
            onClick={() => onChange({ enabled: configuration.enabled })}
          >
            세부 설정 초기화
          </button>
        )}
      </div>
      {editingPhoto && (
        <OpeningStampCropDialog
          mode="photo"
          {...editingPhoto}
          initialCrop={configuration.photoCrop}
          onApply={photoCrop => {
            change({ photoCrop });
            setEditingPhoto(undefined);
          }}
          onClose={() => setEditingPhoto(undefined)}
        />
      )}
    </details>
  );
}
