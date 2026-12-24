'use client';

import { Check } from 'lucide-react';
import { useState } from 'react';

import { cn } from '@/shared/utils/cn';
import { createDefaultProps } from '@/shared/utils/createDefaultProps';

import { MEAL_MENU_STYLES, type MealMenuStyle } from './mealMenuContent';
import { MealMenuPreview } from './MealMenuPreview';

export function MealMenuDesignCards({
  selectedStyle,
  onChoose,
  className,
  thumbnail = false,
}: {
  selectedStyle: MealMenuStyle;
  onChoose: (style: (typeof MEAL_MENU_STYLES)[number]) => void;
  className?: string;
  thumbnail?: boolean;
}) {
  const [sample] = useState(() => createDefaultProps('mealMenu'));

  return (
    <div className={cn('grid grid-cols-2 content-start gap-3', className)}>
      {MEAL_MENU_STYLES.map(style => {
        const selected = style.id === selectedStyle;
        return (
          <div
            key={style.id}
            className={cn(
              'relative flex min-w-0 flex-col rounded-xl border bg-white transition-colors',
              thumbnail ? 'gap-2 p-2' : 'gap-3 p-2.5',
              selected
                ? 'border-neutral-900 ring-1 ring-neutral-900'
                : 'border-neutral-200 hover:border-neutral-500'
            )}
          >
            <div
              className={cn('min-w-0 flex-1', thumbnail && '[zoom:.65]')}
              aria-hidden="true"
            >
              <MealMenuPreview
                compact
                blockInfo={{
                  id: style.id,
                  component: 'mealMenu',
                  type: 'etc',
                  props: { ...sample, menuStyle: style.id },
                }}
              />
            </div>
            <div className="px-1 pb-1 text-center">
              <p
                className={cn(
                  'font-semibold text-neutral-900',
                  thumbnail ? 'text-xs' : 'text-sm'
                )}
              >
                {style.name}
              </p>
              {!thumbnail && (
                <p className="mt-1 min-h-10 break-keep text-xs leading-relaxed text-neutral-600">
                  {style.description}
                </p>
              )}
            </div>
            {selected && (
              <span
                aria-hidden="true"
                className="absolute right-1.5 top-1.5 grid size-6 place-items-center rounded-full bg-neutral-900 text-white"
              >
                <Check size={14} strokeWidth={2.5} />
              </span>
            )}
            <button
              type="button"
              aria-label={`${style.name} 선택`}
              aria-pressed={selected}
              className="absolute inset-0 rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              onClick={() => onChoose(style)}
            />
          </div>
        );
      })}
    </div>
  );
}
