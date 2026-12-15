import { create } from 'zustand';
import { devtools } from 'zustand/middleware';

import { DESKTOP_CONTENT_MIN_WIDTH } from '@/shared/config/layout';
import {
  CORE_ENTRY_CALLOUT_IDS,
  EDITOR_HELP_STEP_IDS,
  type EditorHelpStepId,
} from '@/shared/data/editorHelpSteps';

export type EditorCalloutId = EditorHelpStepId;

export type EditorCalloutState = Record<EditorCalloutId, boolean>;

export type EditorCalloutAvailability = Record<EditorCalloutId, boolean>;

export type EditorHelpTourState = {
  active: boolean;
  stepId: EditorCalloutId | null;
};

type EditorCalloutStore = {
  callouts: EditorCalloutState;
  /**
   * 지금 화면에 실제로 그려져 있는 콜아웃인지 여부.
   * 블록이 없을 때의 순서 도움말, 아무것도 선택하지 않았을 때의 오른쪽 패널처럼
   * 대상 UI가 화면에 없으면 `?` 투어에서 그 단계를 건너뛴다.
   */
  availableCallouts: EditorCalloutAvailability;
  tour: EditorHelpTourState;
  setCalloutOpen: (id: EditorCalloutId, open: boolean) => void;
  showCallout: (id: EditorCalloutId) => void;
  showCalloutFor: (id: EditorCalloutId, durationMs?: number) => void;
  showAllCallouts: () => void;
  showAllCalloutsFor: (durationMs?: number) => void;
  /** 편집기 진입 시 잠깐 보여 주는 핵심 안내(미리보기·블록 목록·페이지 추가)만 연다. */
  showEntryCalloutsFor: (durationMs?: number) => void;
  hideCallout: (id: EditorCalloutId) => void;
  showOnlyCallout: (id: EditorCalloutId) => void;
  hideAllCallouts: () => void;
  resetCallouts: () => void;
  setCalloutAvailable: (id: EditorCalloutId, available: boolean) => void;
  /** `?` 도움말을 한 단계씩 보여 주는 투어를 연다(기본값: 지금 볼 수 있는 첫 단계). */
  startTour: (id?: EditorCalloutId) => void;
  nextTourStep: () => void;
  prevTourStep: () => void;
  endTour: () => void;
};

export const DEFAULT_EDITOR_CALLOUTS: EditorCalloutState = Object.fromEntries(
  EDITOR_HELP_STEP_IDS.map(id => [id, false])
) as EditorCalloutState;

export const DEFAULT_CALLOUT_AVAILABILITY: EditorCalloutAvailability =
  Object.fromEntries(EDITOR_HELP_STEP_IDS.map(id => [id, true])) as
    EditorCalloutAvailability;

export const DEFAULT_EDITOR_TOUR: EditorHelpTourState = {
  active: false,
  stepId: null,
};

const DEFAULT_AUTO_HIDE_MS = 6000;
const autoHideTimers = new Map<EditorCalloutId, ReturnType<typeof setTimeout>>();

/** 화면에 그려져 있는 콜아웃만 투어 순서로 추린다. */
export const getAvailableCalloutIds = (
  available: EditorCalloutAvailability
): EditorCalloutId[] => EDITOR_HELP_STEP_IDS.filter(id => available[id] !== false);

const clearAutoHideTimer = (id: EditorCalloutId) => {
  clearTimeout(autoHideTimers.get(id));
  autoHideTimers.delete(id);
};

const clearAutoHideTimers = () => {
  autoHideTimers.forEach(timer => clearTimeout(timer));
  autoHideTimers.clear();
};

const scheduleAutoHide = (
  id: EditorCalloutId,
  durationMs: number,
  hideCallout: (id: EditorCalloutId) => void
) => {
  clearAutoHideTimer(id);
  autoHideTimers.set(id, setTimeout(() => hideCallout(id), durationMs));
};

const isDesktopViewport = () =>
  typeof window === 'undefined' ||
  window.innerWidth >= DESKTOP_CONTENT_MIN_WIDTH;

const createCallouts = (open: boolean): EditorCalloutState =>
  Object.fromEntries(
    EDITOR_HELP_STEP_IDS.map(id => [id, open])
  ) as EditorCalloutState;

const createCalloutsFor = (ids: EditorCalloutId[]): EditorCalloutState => {
  const opened = new Set(ids);

  return Object.fromEntries(
    EDITOR_HELP_STEP_IDS.map(id => [id, opened.has(id)])
  ) as EditorCalloutState;
};

export const useEditorCalloutStore = create<EditorCalloutStore>()(
  devtools(
    (set, get) => ({
      callouts: DEFAULT_EDITOR_CALLOUTS,
      availableCallouts: DEFAULT_CALLOUT_AVAILABILITY,
      tour: DEFAULT_EDITOR_TOUR,
      setCalloutOpen: (id, open) => {
        if (open && !isDesktopViewport()) return;
        // 투어 중에는 화면에 하나만 띄운다. 상황별 자동 안내가 끼어들지 않게 막는다.
        if (open && get().tour.active) return;
        clearAutoHideTimer(id);
        set(
          state => ({
            callouts: {
              ...state.callouts,
              [id]: open,
            },
          }),
          false,
          'editorCallout/setOpen'
        );
      },
      showCallout: id => {
        if (!isDesktopViewport()) return;
        if (get().tour.active) return;
        clearAutoHideTimer(id);
        set(
          state => ({
            callouts: {
              ...state.callouts,
              [id]: true,
            },
          }),
          false,
          'editorCallout/show'
        );
      },
      showCalloutFor: (id, durationMs = DEFAULT_AUTO_HIDE_MS) => {
        if (!isDesktopViewport()) return;
        if (get().tour.active) return;
        const { showCallout, hideCallout } = get();
        showCallout(id);
        scheduleAutoHide(id, durationMs, hideCallout);
      },
      showAllCallouts: () => {
        clearAutoHideTimers();
        if (!isDesktopViewport()) return;
        set(
          {
            callouts: createCallouts(true),
          },
          false,
          'editorCallout/showAll'
        );
      },
      showAllCalloutsFor: (durationMs = DEFAULT_AUTO_HIDE_MS) => {
        clearAutoHideTimers();
        if (!isDesktopViewport()) return;
        if (get().tour.active) return;
        set(
          {
            callouts: createCallouts(true),
          },
          false,
          'editorCallout/showAllFor'
        );
        const { hideCallout } = get();
        EDITOR_HELP_STEP_IDS.forEach(id =>
          scheduleAutoHide(id, durationMs, hideCallout)
        );
      },
      showEntryCalloutsFor: (durationMs = DEFAULT_AUTO_HIDE_MS) => {
        clearAutoHideTimers();
        if (!isDesktopViewport()) return;
        if (get().tour.active) return;
        set(
          {
            callouts: createCalloutsFor(CORE_ENTRY_CALLOUT_IDS),
          },
          false,
          'editorCallout/showEntryFor'
        );
        const { hideCallout } = get();
        CORE_ENTRY_CALLOUT_IDS.forEach(id =>
          scheduleAutoHide(id, durationMs, hideCallout)
        );
      },
      hideCallout: id => {
        clearAutoHideTimer(id);
        set(
          state => ({
            callouts: {
              ...state.callouts,
              [id]: false,
            },
          }),
          false,
          'editorCallout/hide'
        );
      },
      showOnlyCallout: id => {
        clearAutoHideTimers();
        if (!isDesktopViewport()) return;
        if (get().tour.active) return;
        set(
          {
            callouts: createCalloutsFor([id]),
          },
          false,
          'editorCallout/showOnly'
        );
      },
      hideAllCallouts: () => {
        clearAutoHideTimers();
        set(
          {
            callouts: createCallouts(false),
            tour: DEFAULT_EDITOR_TOUR,
          },
          false,
          'editorCallout/hideAll'
        );
      },
      resetCallouts: () => {
        clearAutoHideTimers();
        set(
          {
            callouts: createCallouts(false),
            availableCallouts: DEFAULT_CALLOUT_AVAILABILITY,
            tour: DEFAULT_EDITOR_TOUR,
          },
          false,
          'editorCallout/reset'
        );
      },
      setCalloutAvailable: (id, available) => {
        if (get().availableCallouts[id] === available) return;
        set(
          state => ({
            availableCallouts: {
              ...state.availableCallouts,
              [id]: available,
            },
          }),
          false,
          'editorCallout/setAvailable'
        );
      },
      startTour: id => {
        clearAutoHideTimers();
        if (!isDesktopViewport()) return;
        const ids = getAvailableCalloutIds(get().availableCallouts);
        if (!ids.length) return;
        const stepId = id && ids.includes(id) ? id : ids[0];
        set(
          {
            callouts: createCallouts(false),
            tour: { active: true, stepId },
          },
          false,
          'editorCallout/startTour'
        );
      },
      nextTourStep: () => {
        const { tour, availableCallouts } = get();
        if (!tour.active || !tour.stepId) return;
        const ids = getAvailableCalloutIds(availableCallouts);
        const index = ids.indexOf(tour.stepId);
        if (index < 0 || index >= ids.length - 1) return;
        set(
          { tour: { active: true, stepId: ids[index + 1] } },
          false,
          'editorCallout/nextTourStep'
        );
      },
      prevTourStep: () => {
        const { tour, availableCallouts } = get();
        if (!tour.active || !tour.stepId) return;
        const ids = getAvailableCalloutIds(availableCallouts);
        const index = ids.indexOf(tour.stepId);
        if (index <= 0) return;
        set(
          { tour: { active: true, stepId: ids[index - 1] } },
          false,
          'editorCallout/prevTourStep'
        );
      },
      endTour: () => {
        clearAutoHideTimers();
        set(
          {
            callouts: createCallouts(false),
            tour: DEFAULT_EDITOR_TOUR,
          },
          false,
          'editorCallout/endTour'
        );
      },
    }),
    { name: 'editor-callout-store' }
  )
);
