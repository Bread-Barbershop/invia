import {
  getBlockEntrance,
  SCROLL_ANIMATION_OPTIONS,
  SCROLL_TRIGGER_MODES,
  supportsPairedEntrance,
} from '@/components/molecules/scroll-fade-in/animationConfig';
import { normalizeGuestBlock } from '@/app/guest/[id]/validation/normalizeGuestBlock';
import { MOTION_EASINGS } from '@/shared/utils/motionSettings';

import { buildShowcaseInvitation } from './buildShowcaseInvitation';
import { buildShowcaseMotion } from './buildShowcaseMotion';
import {
  getShowcaseInvitation,
  SHOWCASE_INVITATIONS,
} from './showcaseInvitations';

import type { ShowcaseInvitation } from './showcaseInvitations';

const ANIMATION_VALUES = SCROLL_ANIMATION_OPTIONS.map(option => option.value);
const EASING_VALUES = Object.keys(MOTION_EASINGS);
const EFFECT_COMPONENTS = [
  'gallery',
  'interview',
  'coupleIntroduction',
  'dressCode',
  'picture',
  'countdown',
];

function motionOf(id: string) {
  const design = getShowcaseInvitation(id);
  if (!design) throw new Error(`초대장 샘플을 찾을 수 없습니다: ${id}`);
  return { design, motion: buildShowcaseMotion(design) };
}

describe('쇼케이스 템플릿 모션 배정', () => {
  it('쇼케이스 템플릿 60종 이상이 모두 기본값 none이 아닌 등장 모션을 갖는다', () => {
    // 카테고리가 늘어도 새로 추가되는 템플릿까지 같은 규칙으로 덮는지 본다.
    expect(SHOWCASE_INVITATIONS.length).toBeGreaterThanOrEqual(60);
    for (const design of SHOWCASE_INVITATIONS) {
      const { scrollAnimation } = buildShowcaseMotion(design);
      expect(scrollAnimation.animationType).not.toBe('none');
      expect(ANIMATION_VALUES).toContain(scrollAnimation.animationType);
    }
  });

  it.each(SHOWCASE_INVITATIONS)(
    '$name의 모션 값은 편집기에서 고를 수 있는 범위 안에 있다',
    design => {
      const { scrollAnimation, invitationEffects } = buildShowcaseMotion(design);
      expect(SCROLL_TRIGGER_MODES).toContain(scrollAnimation.triggerMode);
      expect(EASING_VALUES).toContain(scrollAnimation.animationEasing);
      expect(scrollAnimation.animationDurationMs).toBeGreaterThanOrEqual(200);
      expect(scrollAnimation.animationDurationMs).toBeLessThanOrEqual(2000);
      if (!invitationEffects) return;
      expect(['petals', 'snow', 'confetti', 'bokeh']).toContain(
        invitationEffects.ambientEffect
      );
      // 배경 효과는 초대장 화면 전체에 깔린다.
      expect(invitationEffects.ambientScope).toBe('screen');
    }
  );

  it('표에 없는 새 행사 종류가 들어와도 모션이 꺼지지 않는다', () => {
    const sample = getShowcaseInvitation('showcase-58');
    if (!sample) throw new Error('초대장 샘플을 찾을 수 없습니다.');
    const unknownType = 'yearEnd' as unknown as ShowcaseInvitation['type'];
    const { scrollAnimation } = buildShowcaseMotion({
      ...sample,
      type: unknownType,
    });
    expect(scrollAnimation.animationType).not.toBe('none');
    expect(ANIMATION_VALUES).toContain(scrollAnimation.animationType);
  });

  it.each(['arch', 'classic', 'dashed', 'ticket', 'fold'] as const)(
    '표에 없는 %s 카드는 기본 등장 모션을 사용한다',
    sectionStyle => {
      const { design } = motionOf('showcase-58');
      const { scrollAnimation } = buildShowcaseMotion({
        ...design,
        sectionStyle,
      });

      expect(scrollAnimation).toEqual({
        animationType: 'fade-up',
        animationDurationMs: 800,
        animationEasing: 'natural',
        triggerMode: 'down-only',
      });
    }
  );

  it('같은 템플릿은 몇 번을 계산해도 같은 모션을 낸다', () => {
    for (const design of SHOWCASE_INVITATIONS)
      expect(buildShowcaseMotion(design)).toEqual(buildShowcaseMotion(design));
  });

  it('생신 꽃편지는 생일·종이 디자인의 기본 모션과 효과를 쓴다', () => {
    const { motion } = motionOf('showcase-41');

    expect(motion.scrollAnimation).toMatchObject({
      animationType: 'fade',
      animationDurationMs: 800,
      animationEasing: 'soft',
    });
    expect(motion.invitationEffects).toMatchObject({ ambientEffect: 'petals' });
    expect(motion.blockEntrances).toMatchObject({ picture: 'focus-in' });
  });

  it('정보를 읽는 세미나는 배경 효과 없이 짧은 페이드로 절제한다', () => {
    for (const id of [
      'showcase-12',
      'showcase-13',
      'showcase-14',
      'showcase-15',
      'showcase-16',
      'showcase-38',
      'showcase-39',
      'showcase-40',
      'showcase-59',
    ]) {
      const { motion } = motionOf(id);
      expect(motion.invitationEffects).toBeUndefined();
      expect(['fade', 'fade-up']).toContain(
        motion.scrollAnimation.animationType
      );
      expect(motion.scrollAnimation.animationDurationMs).toBeLessThanOrEqual(
        750
      );
      expect(motion.scrollAnimation.triggerMode).toBe('down-only');
    }
  });

  it('계절과 소재에 맞는 배경 효과를 고른다', () => {
    // 겨울 웨딩·겨울 첫돌은 눈.
    expect(motionOf('showcase-58').motion.invitationEffects).toMatchObject({
      ambientEffect: 'snow',
    });
    expect(motionOf('showcase-48').motion.invitationEffects).toMatchObject({
      ambientEffect: 'snow',
    });
    // 봄 가든 웨딩·꽃시장 생일·첫돌 우체국은 벚꽃.
    expect(motionOf('showcase-23').motion.invitationEffects).toMatchObject({
      ambientEffect: 'petals',
    });
    expect(motionOf('showcase-35').motion.invitationEffects).toMatchObject({
      ambientEffect: 'petals',
    });
    expect(motionOf('showcase-31').motion.invitationEffects).toMatchObject({
      ambientEffect: 'petals',
    });
    // 건배·케이크 파티는 컨페티.
    expect(motionOf('showcase-19').motion.invitationEffects).toMatchObject({
      ambientEffect: 'confetti',
    });
    // 여름밤 영화관·겨울 살롱은 빛망울.
    expect(motionOf('showcase-34').motion.invitationEffects).toMatchObject({
      ambientEffect: 'bokeh',
    });
    expect(motionOf('showcase-57').motion.invitationEffects).toMatchObject({
      ambientEffect: 'bokeh',
    });
    // 흑백 미니멀 웨딩과 정적인 도자 전시는 비워 둔다.
    expect(motionOf('showcase-1').motion.invitationEffects).toBeUndefined();
    expect(motionOf('showcase-56').motion.invitationEffects).toBeUndefined();
  });

  it('쇼케이스는 봉투로 가리지 않고 표지와 본문을 바로 보여준다', () => {
    for (const design of SHOWCASE_INVITATIONS) {
      const { invitationEffects } = buildShowcaseMotion(design);
      expect(invitationEffects?.opening ?? 'direct').toBe('direct');
    }
  });

  it('네 가지 배경 효과와 여러 등장 결을 템플릿마다 나눠 쓴다', () => {
    const effects = new Set(
      SHOWCASE_INVITATIONS.map(
        design => buildShowcaseMotion(design).invitationEffects?.ambientEffect
      )
    );
    expect(effects).toEqual(
      new Set(['snow', 'petals', 'confetti', 'bokeh', undefined])
    );
    const motions = new Set(
      SHOWCASE_INVITATIONS.map(design => {
        const { animationType, animationDurationMs, animationEasing } =
          buildShowcaseMotion(design).scrollAnimation;
        return `${animationType}:${animationDurationMs}:${animationEasing}`;
      })
    );
    expect(motions.size).toBeGreaterThanOrEqual(10);
  });

  it('포인트 등장 효과는 사진·인터뷰 같은 주요 섹션에만 붙는다', () => {
    for (const design of SHOWCASE_INVITATIONS) {
      const components = new Set(design.sections.map(s => s.component));
      const { blockEntrances } = buildShowcaseMotion(design);
      for (const [component, entrance] of Object.entries(blockEntrances)) {
        expect(EFFECT_COMPONENTS).toContain(component);
        expect(components.has(component as (typeof design.sections)[number]['component'])).toBe(true);
        if (entrance === 'paired') expect(supportsPairedEntrance(component)).toBe(true);
        // 저장된 값이 실제 렌더러에서 같은 효과로 해석되어야 한다.
        expect(getBlockEntrance(component, { entranceEffect: entrance })).toBe(
          entrance
        );
      }
    }
  });

  it('쇼케이스 본문이 모션과 블록별 등장 효과를 그대로 들고 있다', () => {
    for (const design of SHOWCASE_INVITATIONS) {
      const motion = buildShowcaseMotion(design);
      const { blocks, bulkData } = buildShowcaseInvitation(design);
      expect(bulkData.scrollAnimation).toEqual(motion.scrollAnimation);
      expect(bulkData.invitationEffects).toEqual(motion.invitationEffects);
      for (const [index, block] of blocks.entries()) {
        const expected = motion.blockEntrances[block.component];
        expect(block.props.entranceEffect).toBe(expected);
        expect(normalizeGuestBlock(block, index)).toMatchObject({ ok: true });
      }
    }
  });
});
