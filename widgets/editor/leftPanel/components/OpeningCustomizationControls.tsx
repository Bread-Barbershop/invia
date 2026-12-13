'use client';

import { useId } from 'react';

import type { OpeningCustomization } from '@/shared/utils/openingCustomization';

const options = [
  { key: 'showNames', label: '이름 표시', defaultChecked: true },
  { key: 'showDate', label: '날짜 표시', defaultChecked: true },
  { key: 'skipOnRevisit', label: '재방문 시 생략', defaultChecked: false },
] as const;

export function OpeningCustomizationControls({
  configuration,
  onChange,
}: {
  configuration?: OpeningCustomization;
  onChange: (value: OpeningCustomization) => void;
}) {
  const headingId = useId();

  return (
    <section
      aria-labelledby={headingId}
      className="w-full min-w-0 rounded-lg border border-border-divider px-3 pb-3"
    >
      <h4
        id={headingId}
        className="flex min-h-10 items-center text-xs font-semibold text-text-secondary"
      >
        오프닝 세부 설정
      </h4>
      <div className="flex flex-wrap gap-x-3 gap-y-2 text-xs text-text-secondary">
        {options.map(({ key, label, defaultChecked }) => (
          <label
            key={key}
            className="inline-flex cursor-pointer items-center gap-1"
          >
            <input
              type="checkbox"
              className="accent-text-primary"
              checked={configuration?.[key] ?? defaultChecked}
              onChange={event =>
                onChange({
                  ...configuration,
                  [key]: event.currentTarget.checked,
                })
              }
            />
            {label}
          </label>
        ))}
      </div>
    </section>
  );
}
