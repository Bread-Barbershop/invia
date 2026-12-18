import { normalizeInvitationEffects } from './invitationEffects';
import {
  applyInvitationMotionPreset,
  INVITATION_MOTION_PRESETS,
} from './invitationMotionPresets';

describe('시그니처 연출 프리셋', () => {
  it('서로 다른 12개의 고유한 조합을 제공한다', () => {
    expect(
      new Set(INVITATION_MOTION_PRESETS.map(preset => preset.id)).size
    ).toBe(12);
    for (const preset of INVITATION_MOTION_PRESETS) {
      expect(
        normalizeInvitationEffects(applyInvitationMotionPreset(preset.id))
      ).toMatchObject({
        motionPreset: preset.id,
        opening: preset.opening,
        ambientEffect: preset.ambientEffect,
      });
    }
  });

  it('프리셋을 바꾸면 직전 조합의 자동 문구와 배경을 교체한다', () => {
    const cinema = applyInvitationMotionPreset('ourFilm', undefined, 'wedding');
    const editorial = applyInvitationMotionPreset(
      'foreverPromise',
      cinema,
      'wedding'
    );
    expect(editorial).toMatchObject({
      openingMessage: 'The Beginning of Forever',
      openingCustomization: {
        backgroundColor: '#f8f3e8',
        texture: 'paper',
        textStyle: { letterSpacing: 0.5 },
      },
    });
  });

  it('직접 설정한 공개 범위와 문구, 사진 설정을 유지하면서 조합을 켠다', () => {
    const cinema = applyInvitationMotionPreset('ourFilm', undefined, 'wedding');
    const next = applyInvitationMotionPreset(
      'roseLetter',
      {
        ...cinema,
        openingMessage: '직접 쓴 문구',
        openingCustomization: {
          ...cinema?.openingCustomization,
          enabled: false,
          subtitle: '직접 쓴 보조 문구',
          showDate: false,
          showNames: false,
          photoSource: 'none',
        },
      },
      'wedding'
    );
    expect(next).toMatchObject({
      openingMessage: '직접 쓴 문구',
      openingCustomization: {
        enabled: true,
        subtitle: '직접 쓴 보조 문구',
        showDate: false,
        showNames: false,
        photoSource: 'none',
      },
    });
    expect(next?.openingCustomization?.textStyle).toBeUndefined();
  });

  it('다른 행사에 웨딩 문구를 쓰지 않는다', () => {
    expect(
      applyInvitationMotionPreset('foreverPromise', undefined, 'seminar')
        ?.openingMessage
    ).toBe('A New Beginning');
  });
});
