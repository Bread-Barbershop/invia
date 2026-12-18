import {
  normalizeInvitationEffects,
  resolveInvitationEffects,
} from './invitationEffects';
import { defaultOpeningMessage } from './openingCustomization';

describe('초대장 오프닝 복원', () => {
  it('시네마틱은 기본 문구를 덮어쓰지 않아 공개 이름을 영화 제목으로 쓴다', () => {
    expect(defaultOpeningMessage('cinematic', 'wedding')).toBeUndefined();
    expect(defaultOpeningMessage('editorial', 'wedding')).toBe('The Beginning of Forever');
  });
  it('새 타이포 오프닝 설정을 정규화하고 맞지 않는 사진 설정을 제거한다', () => {
    const settings = normalizeInvitationEffects({
      opening: 'typewriter',
      openingCustomization: {
        enabled: false,
        subtitle: '  편지를 띄웁니다.  ',
        photoSource: 'gallery',
        duration: 99,
        trigger: 'tap',
        transition: 'zoom',
        skipOnRevisit: true,
        textStyle: {
          fontFamily: '나눔 스퀘어',
          fontSize: 111,
          characterInterval: 2,
          color: '#ABCDEF',
        },
      },
    });

    expect(settings?.openingCustomization).toEqual({
      enabled: false,
      subtitle: '편지를 띄웁니다.',
      duration: 5,
      trigger: 'tap',
      transition: 'zoom',
      skipOnRevisit: true,
      textStyle: {
        fontFamily: '나눔 스퀘어',
        fontSize: 96,
        characterInterval: 18,
        color: '#abcdef',
      },
    });
    expect(resolveInvitationEffects(settings, []).opening).toBe('direct');
    expect(settings?.opening).toBe('typewriter');
  });

  it('직접 고른 공개 사진 식별자와 크롭만 저장한다', () => {
    const settings = normalizeInvitationEffects({
      opening: 'memoryCollage',
      openingCustomization: {
        photoSource: 'gallery',
        photoSelection: {
          blockId: 'public-gallery',
          index: 2,
          privateUrl: '/secret.jpg',
        },
        photoCrop: { x: 0.1, y: 0.1, width: 0.7, height: 0.8 },
      },
    });
    expect(settings?.openingCustomization).toEqual({
      photoSource: 'gallery',
      photoSelection: { blockId: 'public-gallery', index: 2 },
      photoCrop: { x: 0.1, y: 0.1, width: 0.7, height: 0.8 },
    });
  });
  it('우편 오프닝의 유효한 수동 우표 영역만 보존한다', () => {
    const crop = { x: 0.25, y: 0.3, width: 0.5, height: 0.2 };
    const saved = normalizeInvitationEffects({
      opening: 'birthdayPost',
      openingStampCrop: crop,
    });

    expect(saved?.openingStampCrop).toEqual(crop);
    expect(resolveInvitationEffects(saved, []).openingStampCrop).toEqual(crop);
    expect(
      normalizeInvitationEffects({
        opening: 'envelope',
        openingStampCrop: crop,
      })
    ).toEqual({ opening: 'envelope' });
  });

  it.each([
    { x: -0.1, y: 0, width: 0.5, height: 0.5 },
    { x: 0.7, y: 0, width: 0.5, height: 0.5 },
    { x: 0, y: 0, width: Infinity, height: 0.5 },
    { x: 0, y: 0, width: 0.5, height: 0 },
    { x: 0, y: 0, width: 0.5, height: '0.5' },
  ])('잘못된 수동 우표 영역을 자동으로 되돌린다', openingStampCrop => {
    expect(
      normalizeInvitationEffects({ opening: 'birthdayPost', openingStampCrop })
    ).toEqual({ opening: 'birthdayPost' });
  });

  it.each([
    'ribbon',
    'gift',
    'handwriting',
    'polaroid',
    'dreamBlur',
    'birthdayPost',
  ] as const)('저장된 %s 오프닝의 색과 문구, 속도를 복원한다', opening => {
    const saved = normalizeInvitationEffects(
      JSON.parse(
        JSON.stringify({
          opening,
          openingColor: '#ABCDEF',
          openingMessage: '  함께해 주세요  ',
          openingSpeed: 1.25,
          ambientEffect: 'confetti',
        })
      )
    );
    const effects = resolveInvitationEffects(saved, []);
    expect(effects).toMatchObject({
      opening,
      advancedOpening: {
        color: '#abcdef',
        message: '함께해 주세요',
        speed: 1.25,
      },
      ambient: [{ effect: 'confetti' }],
    });
  });

  it('깨진 색과 문구를 없애고 속도를 지원 범위에 맞춘다', () => {
    expect(
      normalizeInvitationEffects({
        opening: 'gift',
        openingColor: 'transparent',
        openingMessage: 42,
        openingSpeed: 30,
      })
    ).toEqual({ opening: 'gift', openingSpeed: 2 });
  });

  it('등록되지 않은 새 오프닝은 기존 편지봉투 설정으로 되돌린다', () => {
    const saved = normalizeInvitationEffects({
      opening: 'toString',
      openingColor: '#abcdef',
    });
    const effects = resolveInvitationEffects(saved, [
      {
        component: 'visualEffects',
        props: { showEnvelopeIntro: true, effectSpeed: 0.75 },
      },
    ]);
    expect(effects).toMatchObject({
      opening: 'envelope',
      openingMotion: { speed: 0.75 },
      advancedOpening: undefined,
    });
  });
});

describe('초대장 배경 효과 복원', () => {
  const blocks = ['petals', 'confetti', 'petals'].map(effect => ({
    component: 'visualEffects',
    props: { effect, effectSpeed: 0.5 },
  }));

  it('예전 블록의 조합과 속도, 전체 화면 범위를 복원한다', () => {
    const effects = resolveInvitationEffects(undefined, blocks);
    expect(effects.ambient.map(({ effect, speed }) => [effect, speed])).toEqual(
      [
        ['petals', 0.5],
        ['confetti', 0.5],
      ]
    );
    expect(effects.ambientScope).toBe('screen');
  });

  it.each([true, false])(
    '예전 축하 설정이 %s이면 컨페티 블록을 제외하고 다른 배경 효과를 복원한다',
    confetti => {
      const effects = resolveInvitationEffects({ confetti }, blocks);

      expect(effects.ambient.map(({ effect }) => effect)).toEqual(['petals']);
      expect(effects.ambientScope).toBe('screen');
    }
  );

  it('배경 효과 없음을 명시하면 입자를 끄고 오프닝과 표시 범위를 유지한다', () => {
    const effects = resolveInvitationEffects(
      {
        ambientEffect: 'none',
        ambientScope: 'screen',
        opening: 'envelope',
        confetti: true,
      },
      blocks
    );
    expect(effects).toMatchObject({
      ambient: [],
      ambientScope: 'screen',
      opening: 'envelope',
    });
  });

  it('호스트가 지정한 오프닝과 배경 효과의 해제 상태를 변환 뒤에도 우선한다', () => {
    const settings = normalizeInvitationEffects(
      { opening: 'direct', ambientEffect: 'none' },
      [
        {
          component: 'visualEffects',
          props: { showEnvelopeIntro: true, effect: 'petals' },
        },
      ]
    );
    expect(resolveInvitationEffects(settings, [])).toMatchObject({
      opening: 'direct',
      ambient: [],
    });
  });

  it('알 수 없는 저장값은 버리고 유효한 개별 설정을 보존한다', () => {
    expect(
      normalizeInvitationEffects({
        ambientEffect: 'typo',
        ambientScope: 'poster',
      })
    ).toEqual({ ambientScope: 'poster' });
    expect(
      normalizeInvitationEffects({
        ambientEffect: 'snow',
        ambientScope: 'typo',
      })
    ).toEqual({ ambientEffect: 'snow' });
    expect(normalizeInvitationEffects({ ambientScope: 123 })).toBeUndefined();
  });
});
