import { EDITOR_HELP_STEP_IDS } from '@/shared/data/editorHelpSteps';

import {
  getAvailableCalloutIds,
  useEditorCalloutStore,
} from './useEditorCalloutStore';

describe('편집기 도움말 콜아웃 스토어', () => {
  const originalInnerWidth = window.innerWidth;

  beforeEach(() => {
    window.innerWidth = 1440;
    useEditorCalloutStore.getState().resetCallouts();
  });

  afterEach(() => {
    useEditorCalloutStore.getState().resetCallouts();
    jest.useRealTimers();
    window.innerWidth = originalInnerWidth;
  });

  it('데스크톱 폭(1340px)보다 좁으면 투어를 열지 않는다', () => {
    window.innerWidth = 1339;

    useEditorCalloutStore.getState().startTour();

    expect(useEditorCalloutStore.getState().tour).toEqual({
      active: false,
      stepId: null,
    });
  });

  it('? 투어는 한 번에 한 단계만 연다', () => {
    useEditorCalloutStore.getState().startTour();

    const { tour, callouts } = useEditorCalloutStore.getState();

    expect(tour).toEqual({ active: true, stepId: 'left-panel' });
    expect(Object.values(callouts).filter(Boolean)).toHaveLength(0);
  });

  it('다음·이전 단계로 한 칸씩 이동한다', () => {
    const { startTour, nextTourStep, prevTourStep } =
      useEditorCalloutStore.getState();
    startTour();

    nextTourStep();
    expect(useEditorCalloutStore.getState().tour.stepId).toBe('preview-panel');

    prevTourStep();
    expect(useEditorCalloutStore.getState().tour.stepId).toBe('left-panel');
  });

  it('마지막 단계에서는 다음으로, 첫 단계에서는 이전으로 넘어가지 않는다', () => {
    const { startTour, nextTourStep, prevTourStep } =
      useEditorCalloutStore.getState();

    startTour();
    prevTourStep();
    expect(useEditorCalloutStore.getState().tour.stepId).toBe('left-panel');

    startTour(EDITOR_HELP_STEP_IDS[EDITOR_HELP_STEP_IDS.length - 1]);
    nextTourStep();
    expect(useEditorCalloutStore.getState().tour.stepId).toBe(
      EDITOR_HELP_STEP_IDS[EDITOR_HELP_STEP_IDS.length - 1]
    );
  });

  it('화면에 없는 단계는 투어에서 건너뛴다', () => {
    const { setCalloutAvailable, startTour, nextTourStep } =
      useEditorCalloutStore.getState();

    setCalloutAvailable('left-panel', false);
    startTour();
    expect(useEditorCalloutStore.getState().tour.stepId).toBe('preview-panel');

    nextTourStep();
    expect(useEditorCalloutStore.getState().tour.stepId).toBe('order-panel');
  });

  it('그만 보기를 누르면 투어와 안내를 모두 닫는다', () => {
    const { startTour, endTour, showCallout } =
      useEditorCalloutStore.getState();

    startTour();
    showCallout('preview-panel');
    endTour();

    const { tour, callouts } = useEditorCalloutStore.getState();
    expect(tour).toEqual({ active: false, stepId: null });
    expect(Object.values(callouts).filter(Boolean)).toHaveLength(0);
  });

  it('진입 안내는 핵심 3곳만 6초 동안 보여 준다', () => {
    jest.useFakeTimers();
    const { showEntryCalloutsFor } = useEditorCalloutStore.getState();

    showEntryCalloutsFor();

    expect(useEditorCalloutStore.getState().callouts).toMatchObject({
      'preview-panel': true,
      'order-panel': true,
      'add-page-button': true,
      'left-panel': false,
      'right-panel': false,
      'upload-button': false,
    });

    jest.advanceTimersByTime(6000);

    expect(
      Object.values(useEditorCalloutStore.getState().callouts).filter(Boolean)
    ).toHaveLength(0);
  });

  it('투어 중에는 상황별 자동 안내가 끼어들지 않는다', () => {
    jest.useFakeTimers();
    const { startTour, showCalloutFor } = useEditorCalloutStore.getState();

    startTour();
    showCalloutFor('order-panel');

    expect(useEditorCalloutStore.getState().callouts['order-panel']).toBe(
      false
    );
    expect(useEditorCalloutStore.getState().tour.active).toBe(true);
  });

  it('모바일 폭으로 줄이면 hideAllCallouts가 투어도 닫는다', () => {
    const { startTour, hideAllCallouts } = useEditorCalloutStore.getState();
    startTour();

    hideAllCallouts();

    expect(useEditorCalloutStore.getState().tour.active).toBe(false);
  });

  it('화면에 표시된 단계만 투어 순서대로 추린다', () => {
    const ids = getAvailableCalloutIds({
      'left-panel': false,
      'preview-panel': true,
      'order-panel': true,
      'add-page-button': true,
      'share-url-button': true,
      'settings-button': true,
      'audiences-button': true,
      'preview-button': true,
      'upload-button': true,
      'right-panel': false,
      'help-button': true,
    });

    expect(ids).not.toContain('left-panel');
    expect(ids).not.toContain('right-panel');
    expect(ids).toHaveLength(EDITOR_HELP_STEP_IDS.length - 2);
  });
});
