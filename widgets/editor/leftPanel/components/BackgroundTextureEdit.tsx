'use client';

import { animate, motion, useMotionValue, useTransform } from 'framer-motion';
import { useEffect, useId } from 'react';
import { useShallow } from 'zustand/shallow';

import { usePrefersReducedMotion } from '@/components/organisms/gallery/hooks/usePrefersReducedMotion';
import {
  BACKGROUND_TEXTURE_OPTIONS,
  backgroundTextureImage,
  type BackgroundTextureSettings,
} from '@/shared/data/backgroundTextures';
import { useEditorStore } from '@/shared/store/editorStore/useEditorStore';
import { parseInvitationBackgroundColor } from '@/shared/utils/invitationBackgroundColor';

import { StyleThumbnailCard } from './StyleThumbnailCard';

export default function BackgroundTextureEdit({
  colorOverride,
  textureOverride,
}: {
  colorOverride?: string;
  textureOverride?: BackgroundTextureSettings;
} = {}) {
  const { backgroundColor, backgroundTexture, setBackgroundTexture } =
    useEditorStore(
      useShallow(state => ({
        backgroundColor: state.backgroundColor,
        backgroundTexture: state.backgroundTexture,
        setBackgroundTexture: state.setBackgroundTexture,
      }))
    );
  const headingId = useId();
  const visibleColor = colorOverride ?? backgroundColor;
  const visibleTexture = textureOverride ?? backgroundTexture;
  const color = parseInvitationBackgroundColor(visibleColor);
  const swatchColor = color
    ? `rgb(${color.r}, ${color.g}, ${color.b})`
    : visibleColor;
  const selectedMaterial = BACKGROUND_TEXTURE_OPTIONS.find(
    ({ id }) => id === visibleTexture.material
  );

  return (
    <section className="w-full" aria-label="배경 질감">
      <div className="mb-2.5 flex items-center justify-between gap-2">
        <h4 id={headingId} className="text-sm font-semibold text-text-primary">
          질감
        </h4>
        <span className="text-xs text-text-secondary" aria-live="polite">
          {selectedMaterial?.label}
        </span>
      </div>
      <div
        role="group"
        aria-labelledby={headingId}
        className="grid grid-cols-4 gap-x-2 gap-y-2.5"
      >
        {BACKGROUND_TEXTURE_OPTIONS.map(({ id, label, size }) => (
          <StyleThumbnailCard
            key={id}
            label={label}
            pressed={id === visibleTexture.material}
            thumbnailClassName="h-9"
            thumbnailStyle={{ backgroundColor: swatchColor }}
            labelClassName="px-0 text-xs leading-normal"
            onClick={() =>
              setBackgroundTexture({ ...backgroundTexture, material: id })
            }
          >
            {id !== 'none' && (
              <span
                className="absolute inset-0 rounded-[inherit] opacity-[0.84]"
                style={{
                  backgroundImage: backgroundTextureImage(id),
                  backgroundPosition: '39% 48%',
                  backgroundSize: `${size * 0.6}px`,
                }}
              />
            )}
          </StyleThumbnailCard>
        ))}
      </div>
      {visibleTexture.material !== 'none' && (
        <TextureStrengthSlider
          strength={visibleTexture.strength}
          onChange={strength =>
            setBackgroundTexture({ ...backgroundTexture, strength })
          }
        />
      )}
    </section>
  );
}

function TextureStrengthSlider({
  strength,
  onChange,
}: {
  strength: number;
  onChange: (strength: number) => void;
}) {
  const rangeId = useId();
  const reducedMotion = usePrefersReducedMotion();
  const displayed = useMotionValue(strength);
  const percent = useTransform(displayed, value => `${Math.round(value)}%`);

  useEffect(() => {
    if (reducedMotion) {
      displayed.jump(strength);
      return;
    }
    const animation = animate(displayed, strength, {
      duration: 0.3,
      ease: 'easeOut',
    });
    return () => animation.stop();
  }, [displayed, reducedMotion, strength]);

  return (
    <div className="mt-3.5 grid grid-cols-[auto_1fr_40px] items-center gap-2.5 text-xs text-text-secondary">
      <label htmlFor={rangeId}>질감 강도</label>
      <div className="relative grid h-5 min-w-0 items-center">
        <input
          id={rangeId}
          type="range"
          min={0}
          max={100}
          value={strength}
          aria-valuetext={`${strength}%`}
          className="peer absolute inset-0 z-10 m-0 h-full w-full cursor-pointer opacity-0 accent-primary forced-colors:opacity-100"
          onChange={event => onChange(Number(event.target.value))}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none mx-2 h-1.5 rounded-full bg-black/15 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-4 peer-focus-visible:outline-primary forced-colors:hidden"
        >
          <motion.div
            className="relative h-full rounded-full bg-primary"
            style={{ width: percent }}
          >
            <span className="absolute top-1/2 right-0 size-4 translate-x-1/2 -translate-y-1/2 rounded-full bg-primary" />
          </motion.div>
        </div>
      </div>
      <motion.output
        htmlFor={rangeId}
        aria-live="off"
        className="text-right tabular-nums"
      >
        {percent}
      </motion.output>
    </div>
  );
}
