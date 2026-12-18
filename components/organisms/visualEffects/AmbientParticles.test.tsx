import { render, waitFor } from '@testing-library/react';

import { AMBIENT_EFFECT_OPTIONS } from '@/shared/utils/invitationAmbient';
import {
  normalizeInvitationEffects,
  resolveInvitationEffects,
} from '@/shared/utils/invitationEffects';

import { AmbientParticles } from './ParticleLayer';

describe('배경 효과 라이브러리', () => {
  it('등록된 효과 30가지를 모두 실제 입자 레이어로 렌더링한다', async () => {
    const options = AMBIENT_EFFECT_OPTIONS.filter(
      option => option.value !== 'none'
    );
    expect(options).toHaveLength(30);
    const { container, rerender } = render(<></>);

    for (const { value } of options) {
      const effects = resolveInvitationEffects({ ambientEffect: value }, []);
      rerender(<AmbientParticles effects={effects} placement="poster" />);
      const layer = container.querySelector(`[data-invia-ambient="${value}"]`);
      await waitFor(() => expect(layer?.childElementCount).toBeGreaterThan(0));
    }
  });

  it('설정된 시점과 범위에만 배경을 그리고 오프닝 일시 정지를 따르게 한다', () => {
    const effects = resolveInvitationEffects(
      {
        ambientEffect: 'butterflies',
        ambientScope: 'screen',
        ambientPhase: 'opening',
      },
      []
    );
    const { container, rerender } = render(
      <AmbientParticles effects={effects} placement="screen" />
    );
    expect(container).toBeEmptyDOMElement();
    rerender(
      <AmbientParticles effects={effects} placement="poster" phase="opening" />
    );
    expect(container).toBeEmptyDOMElement();
    rerender(
      <AmbientParticles
        effects={effects}
        placement="screen"
        phase="opening"
        paused
      />
    );
    expect(
      container.querySelector('[data-invia-ambient-phase="opening"]')
    ).toHaveAttribute('data-invia-paused');
  });

  it('저장 시 배경 팔레트와 수치의 범위를 검증하고 꺼진 효과 설정을 보존한다', () => {
    const saved = normalizeInvitationEffects({
      ambientEffect: 'goldDust',
      ambientPhase: 'both',
      ambientEnabled: false,
      ambientMotion: {
        palette: ['#AABBCC', 'failed'],
        density: 3,
        speed: Infinity,
        direction: -90,
        origin: 'edges',
      },
    });
    expect(saved).toEqual({
      ambientEffect: 'goldDust',
      ambientPhase: 'both',
      ambientEnabled: false,
      ambientMotion: {
        palette: ['#aabbcc'],
        density: 1.5,
        direction: -90,
        origin: 'edges',
      },
    });
    expect(resolveInvitationEffects(saved, []).ambient).toEqual([]);
    expect(
      resolveInvitationEffects({ ...saved, ambientEnabled: true }, [])
        .ambient[0]?.tuning
    ).toEqual(saved?.ambientMotion);
  });
});
