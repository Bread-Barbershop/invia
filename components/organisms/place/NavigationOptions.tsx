/* eslint-disable @next/next/no-img-element -- Local app icons match the destination buttons. */
'use client';

import { useId } from 'react';

import { CheckboxIndicator } from '@/components/atoms/checkbox-indicator';
import { cn } from '@/shared/utils/cn';

import {
  NAVIGATION_APPS,
  selectedNavigationApps,
  type NavigationAppId,
} from './navigationApps';

interface Props {
  value?: NavigationAppId[] | null;
  onChange: (selection: NavigationAppId[]) => void;
}

export function NavigationOptions({ value, onChange }: Props) {
  const groupId = useId();
  const selected = selectedNavigationApps(value);
  const all = selected.length === NAVIGATION_APPS.length;
  const update = (appId: NavigationAppId, checked: boolean) => {
    onChange(
      NAVIGATION_APPS.filter(app =>
        app.id === appId ? checked : selected.includes(app)
      ).map(app => app.id)
    );
  };
  return (
    <fieldset className="w-full min-w-0 pb-1">
      <legend className="sr-only">길 안내 앱 선택</legend>
      <div className="mb-2 flex items-center justify-between">
        <span className="text-xs text-text-tertiary" role="status">
          {selected.length
            ? `선택한 앱 ${selected.length}개`
            : '길 안내가 표시되지 않아요.'}
        </span>
        <button
          type="button"
          className="cursor-pointer py-1 text-xs font-semibold text-primary hover:underline"
          onClick={() =>
            onChange(all ? [] : NAVIGATION_APPS.map(app => app.id))
          }
        >
          {all ? '전체 해제' : '전체 선택'}
        </button>
      </div>
      <div className="grid grid-cols-2 gap-2">
        {NAVIGATION_APPS.map(app => {
          const id = groupId + '-' + app.id;
          const checked = selected.includes(app);
          return (
            <div
              key={app.id}
              className={cn(
                'relative flex min-h-11 min-w-0 items-center rounded-lg border pl-2.5 motion-safe:transition-colors motion-safe:[&_svg]:transition-opacity focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-primary',
                checked
                  ? 'border-primary/40 bg-bg-sub'
                  : 'border-border-button bg-white hover:bg-btn-hover'
              )}
            >
              <CheckboxIndicator
                id={id}
                size="sm"
                className="motion-safe:transition-colors"
                checked={checked}
                onChange={event => update(app.id, event.target.checked)}
              />
              <label
                className="absolute inset-0 flex cursor-pointer select-none items-center gap-1.5 pl-8 text-[13px] font-medium text-text-plain"
                htmlFor={id}
              >
                <img
                  alt=""
                  src={app.icon.src}
                  className="size-4 shrink-0 object-contain"
                  width={16}
                  height={16}
                />
                {app.label}
              </label>
            </div>
          );
        })}
      </div>
    </fieldset>
  );
}
