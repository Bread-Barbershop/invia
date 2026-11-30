import { useEditorStore } from '@/shared/store/editorStore/useEditorStore';
import type { BulkJson } from '@/app/guest/[id]/types/guestTypes';
import { usesDarkInvitationCards } from './invitationBackgroundColor';
import { effectiveStylePreset } from './effectiveStylePreset';

describe('프리셋 스타일 상속', () => {
  it('기존 초대장에 질감이 없으면 그대로 두고 프리셋 선택 시에만 적용한다', () => {
    const { titleData, bodyData, backgroundColor, scrollAnimation } =
      useEditorStore.getState();
    const legacy: BulkJson = {
      titleData,
      bodyData,
      backgroundColor,
      scrollAnimation,
      isZoom: false,
    };
    expect(effectiveStylePreset(legacy).backgroundTexture).toBeUndefined();
    expect(effectiveStylePreset(legacy, 'ivory').backgroundTexture).toEqual({
      material: 'linen',
      strength: 35,
    });
    expect(legacy.backgroundTexture).toBeUndefined();
  });
  it('없거나 알 수 없는 프리셋은 원본 스타일을 그대로 쓴다', () => {
    const base = useEditorStore.getState();
    expect(effectiveStylePreset(base)).toBe(base);
    expect(effectiveStylePreset(base, 'unknown')).toBe(base);
  });
  it('어두운 프리셋은 원본을 유지하며 자동 대비 카드를 사용한다', () => {
    const base = useEditorStore.getState();
    const resolved = effectiveStylePreset(base, 'plum');
    expect(resolved.backgroundColor).toBe('#251426');
    expect(resolved.titleData.color).toBe('#FFF4FA');
    expect(
      usesDarkInvitationCards(
        resolved.backgroundColor,
        resolved.titleData,
        resolved.bodyData
      )
    ).toBe(true);
    expect(base.backgroundColor).not.toBe('#251426');
  });
});
