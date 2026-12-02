import { act, render } from '@testing-library/react';

import {
  DEFAULT_SCROLL_ANIMATION,
  type ScrollAnimationSettings,
} from '@/components/molecules/scroll-fade-in/animationConfig';
import { ScrollFadeIn } from '@/components/molecules/scroll-fade-in/ScrollFadeIn';
import { InvitationVisualEffects } from '@/components/organisms/visualEffects/VisualEffectsPreview';
import { resolveInvitationEffects } from '@/shared/utils/invitationEffects';

import { buildShowcaseInvitation } from './buildShowcaseInvitation';
import { buildShowcaseMotion } from './buildShowcaseMotion';
import { getShowcaseInvitation } from './showcaseInvitations';

function showcaseEffects(id: string) {
  const design = getShowcaseInvitation(id);
  if (!design) throw new Error(`초대장 샘플을 찾을 수 없습니다: ${id}`);
  const { blocks, bulkData } = buildShowcaseInvitation(design);
  return resolveInvitationEffects(bulkData.invitationEffects, blocks);
}

// jsdom에는 IntersectionObserver가 없어 ScrollFadeIn이 모션을 통째로 끈다.
// 관찰 대상과 교차 시점을 직접 조종하는 관찰자를 두고, 렌더 결과가
// '숨김 → 등장' 순서로 실제로 바뀌는지 확인한다.
type MockEntry = { isIntersecting: boolean; target: Element };
// 콜백 타입의 매개변수 이름은 서명에만 쓰인다.
// eslint-disable-next-line no-unused-vars
type MockCallback = (entries: MockEntry[], observer: unknown) => void;

const observers: { fire: jest.Mock<void, [boolean]> }[] = [];

beforeAll(() => {
  class MockIntersectionObserver {
    private readonly callback: MockCallback;
    private readonly targets = new Set<Element>();

    constructor(callback: MockCallback) {
      this.callback = callback;
      observers.push({
        fire: jest.fn((isIntersecting: boolean) => {
          const entries: MockEntry[] = [...this.targets].map(target => ({
            isIntersecting,
            target,
          }));
          this.callback(entries, this);
        }),
      });
    }

    observe(target: Element) {
      this.targets.add(target);
    }

    unobserve(target: Element) {
      this.targets.delete(target);
    }

    disconnect() {
      this.targets.clear();
    }

    takeRecords(): IntersectionObserverEntry[] {
      return [];
    }
  }

  Object.defineProperty(window, 'IntersectionObserver', {
    writable: true,
    configurable: true,
    value: MockIntersectionObserver,
  });
});

function lastObserver() {
  const observer = observers.at(-1);
  if (!observer) throw new Error('IntersectionObserver가 만들어지지 않았습니다.');
  return observer;
}

describe('쇼케이스 모션이 실제 화면에 걸린다', () => {
  it('겨울 웨딩은 눈이 내리고 봉투로 가리지 않는다', () => {
    const effects = showcaseEffects('showcase-58');
    expect(effects.opening).toBe('direct');
    expect(effects.ambient).toEqual([
      expect.objectContaining({ effect: 'snow' }),
    ]);
    render(<InvitationVisualEffects effects={effects} />);
    expect(document.querySelector('.invia-effect-snow')).toBeInTheDocument();
    expect(document.querySelector('.invia-effect-layer')).toBeInTheDocument();
  });

  it('생일 파티는 종이 컨페티가 흩날린다', () => {
    render(<InvitationVisualEffects effects={showcaseEffects('showcase-19')} />);
    expect(document.querySelector('.invia-effect-confetti')).toBeInTheDocument();
  });

  it('흑백 미니멀 웨딩은 아무 효과도 덮지 않는다', () => {
    render(<InvitationVisualEffects effects={showcaseEffects('showcase-1')} />);
    expect(document.querySelector('.invia-effect-layer')).toBeNull();
  });

  it('템플릿 모션을 그대로 넣으면 첫 화면에서 블록이 숨은 채 등장을 기다린다', () => {
    const design = getShowcaseInvitation('showcase-58');
    if (!design) throw new Error('초대장 샘플을 찾을 수 없습니다.');
    const { scrollAnimation } = buildShowcaseMotion(design);

    observers.length = 0;
    const { container } = render(
      <ScrollFadeIn
        {...(scrollAnimation as ScrollAnimationSettings)}
        className="probe"
      >
        <p>본문</p>
      </ScrollFadeIn>
    );

    const item = container.querySelector('.scroll-fade-in-item');
    // focus-in은 흐림 + 투명에서 시작해 스크롤과 함께 선명해진다.
    expect(item).toHaveClass('opacity-0');
    expect(item).toHaveClass('blur-sm');

    // 화면에 들어오면 템플릿에 배정된 시간·곡선으로 나타난다.
    const observer = lastObserver();
    act(() => observer.fire(true));
    expect(item).toHaveClass('opacity-100');
    expect(item).toHaveStyle({
      transitionDuration: '1000ms',
      transitionTimingFunction: 'ease-in-out',
    });
  });

  it('효과 없음(none)이던 예전 값은 처음부터 그대로 보인다', () => {
    const { container } = render(
      <ScrollFadeIn {...DEFAULT_SCROLL_ANIMATION} className="probe">
        <p>본문</p>
      </ScrollFadeIn>
    );
    const item = container.querySelector('.scroll-fade-in-item');
    expect(item).toHaveClass('opacity-100');
    expect(item).not.toHaveClass('opacity-0');
  });
});
