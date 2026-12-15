'use client';

import { type RefObject, useEffect } from 'react';

import { EditorCallout } from '@/components/molecules/editor-callout';
import { getEditorHelpStep } from '@/shared/data/editorHelpSteps';
import {
  getAvailableCalloutIds,
  useEditorCalloutStore,
  type EditorCalloutId,
} from '@/shared/store/useEditorCalloutStore';
import { cn } from '@/shared/utils/cn';

type EditorHelpCalloutProps = {
  calloutId: EditorCalloutId;
  targetRef: RefObject<HTMLElement | null>;
  avoidRef?: RefObject<HTMLElement | null>;
  /** 상황에 따라 문구가 달라지는 안내(예: 블록이 하나뿐일 때의 순서 도움말)에서 덮어쓴다. */
  text?: string;
  /**
   * 대상 UI가 지금 화면에 있는지. `false`면 `?` 투어에서 이 단계를 건너뛴다.
   * (오른쪽 패널이 숨겨져 있거나 순서 목록에 블록이 없을 때)
   */
  available?: boolean;
};

const TOUR_BUTTON_CLASS =
  'cursor-pointer rounded-[4px] px-2 py-1 text-[12px] font-semibold leading-4 text-white transition-colors hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white/70 disabled:cursor-default disabled:opacity-35 disabled:hover:bg-transparent';

/**
 * 편집기 도움말 말풍선.
 *
 * - 평소에는 `useEditorCalloutStore`의 콜아웃 상태(진입 안내·상황별 힌트)를 그대로 보여 준다.
 * - `?` 버튼으로 투어가 열리면 그 단계일 때만 나타나고, 이전/다음/그만 보기 버튼을 함께 띄운다.
 *
 * 문구·화살표 방향은 `shared/data/editorHelpSteps.ts` 한 곳에서 관리한다.
 */
function EditorHelpCallout({
  calloutId,
  targetRef,
  avoidRef,
  text,
  available = true,
}: EditorHelpCalloutProps) {
  const step = getEditorHelpStep(calloutId);
  const isCalloutOpen = useEditorCalloutStore(
    state => state.callouts[calloutId]
  );
  const tourActive = useEditorCalloutStore(state => state.tour.active);
  const tourStepId = useEditorCalloutStore(state => state.tour.stepId);
  const availableCallouts = useEditorCalloutStore(
    state => state.availableCallouts
  );
  const setCalloutAvailable = useEditorCalloutStore(
    state => state.setCalloutAvailable
  );
  const nextTourStep = useEditorCalloutStore(state => state.nextTourStep);
  const prevTourStep = useEditorCalloutStore(state => state.prevTourStep);
  const endTour = useEditorCalloutStore(state => state.endTour);

  useEffect(() => {
    setCalloutAvailable(calloutId, available);
  }, [available, calloutId, setCalloutAvailable]);

  const tourStepIds = getAvailableCalloutIds(availableCallouts);
  const position = tourStepIds.indexOf(calloutId) + 1;
  const total = tourStepIds.length;
  const isTourStep = tourActive && tourStepId === calloutId;
  const open = available && (isTourStep || (!tourActive && isCalloutOpen));
  const resolvedText = text ?? step.text;

  return (
    <EditorCallout
      targetRef={targetRef}
      avoidRef={avoidRef}
      open={open}
      arrowSide={step.arrowSide}
      targetAnchor={step.targetAnchor}
      offset={step.offset}
      interactive={isTourStep}
      ariaLabel={
        isTourStep ? `편집기 도움말 ${position}/${total} ${step.title}` : undefined
      }
      className={cn(
        'max-w-[320px] break-keep text-[14px] leading-[22px]',
        isTourStep && 'min-w-[220px]'
      )}
      text={isTourStep ? undefined : resolvedText}
    >
      {isTourStep ? (
        <div className="flex flex-col">
          <p className="m-0 flex items-center gap-1.5 text-[11px] font-semibold leading-4 tracking-[0.02em] text-white/65">
            <span>
              도움말 {position} / {total}
            </span>
            <span aria-hidden="true">·</span>
            <span className="truncate">{step.area}</span>
          </p>
          <p className="m-0 mt-1 text-[14px] font-medium leading-[22px] text-white">
            {resolvedText}
          </p>
          <div className="mt-2 flex items-center gap-1.5 border-t border-white/15 pt-1.5">
            <button
              type="button"
              className={TOUR_BUTTON_CLASS}
              disabled={position <= 1}
              onClick={event => {
                event.stopPropagation();
                prevTourStep();
              }}
            >
              ← 이전
            </button>
            <button
              type="button"
              className={TOUR_BUTTON_CLASS}
              disabled={position >= total}
              onClick={event => {
                event.stopPropagation();
                nextTourStep();
              }}
            >
              다음 →
            </button>
            <button
              type="button"
              className={cn(TOUR_BUTTON_CLASS, 'ml-auto text-white/75')}
              onClick={event => {
                event.stopPropagation();
                endTour();
              }}
            >
              그만 보기
            </button>
          </div>
        </div>
      ) : undefined}
    </EditorCallout>
  );
}

export default EditorHelpCallout;
