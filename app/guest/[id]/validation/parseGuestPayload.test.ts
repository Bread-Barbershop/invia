/**
 * @jest-environment node
 */

import { parseGuestPayload } from '@/app/guest/[id]/validation/parseGuestPayload';

const bulkData = {
  backgroundColor: '#ffffff',
  titleData: {
    font: 'font-lineseed',
    fontSize: '20px',
    fontWeight: '700',
    color: '#FA7564',
    isDefault: false,
  },
  bodyData: {
    font: 'font-lineseed',
    fontSize: '16px',
    fontWeight: '500',
    color: '#000000',
    isDefault: false,
  },
};

const basePayload = {
  mainPoster: {
    version: '1.0.0',
    objects: [],
    background: '#ffffff',
    thumbnailFileId: 'thumbnail-file-id',
  },
  blocks: [],
  bgm: {
    selectedBgmId: null,
    isLoop: false,
    volume: 0.2,
    userBgmTitle: null,
    userBgmDuration: null,
    userBgmFileId: null,
  },
  bulkData,
};

describe('parseGuestPayload', () => {
  it.each([undefined, null, 'honey-in-blue'])(
    '초대장 음악 설정 %s의 우선순위에 맞춰 기존 음악 블록을 변환한다',
    selectedBgmId => {
      const result = parseGuestPayload({
        ...basePayload,
        bgm:
          selectedBgmId === undefined
            ? undefined
            : { ...basePayload.bgm, selectedBgmId },
        blocks: [
          {
            id: 'legacy-music',
            type: 'wedding',
            component: 'bgm',
            props: {
              selectedBgmId: 'quiet-step-to-forever',
              isLoop: true,
              volume: 0.6,
            },
          },
          { id: 'greeting', type: 'wedding', component: 'greeting', props: {} },
        ],
      });
      expect(result.ok).toBe(true);
      if (!result.ok) return;
      expect(result.payload.blocks.map(({ id }) => id)).toEqual(['greeting']);
      expect(result.payload.bgm).toMatchObject(
        selectedBgmId === undefined
          ? {
              selectedBgmId: 'quiet-step-to-forever',
              isLoop: true,
              volume: 0.6,
            }
          : { selectedBgmId, isLoop: false, volume: 0.2 }
      );
      expect(result.warnings).toEqual([]);
    }
  );

  it('공식 표지 행사 종류와 공개 우표 오프닝의 수동 영역을 복원한다', () => {
    const openingStampCrop = { x: 0.1, y: 0.2, width: 0.4, height: 0.1 };
    const result = parseGuestPayload({
      ...basePayload,
      mainPoster: { ...basePayload.mainPoster, openingTemplateType: 'wedding' },
      bulkData: {
        ...bulkData,
        invitationEffects: { opening: 'birthdayPost', openingStampCrop },
      },
    });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.payload.mainPoster.openingTemplateType).toBe('wedding');
    expect(result.payload.bulkData.invitationEffects).toEqual({
      opening: 'birthdayPost',
      openingStampCrop,
    });
  });

  it('유효한 프리셋 ID와 원본 스타일을 함께 보존한다', () => {
    const result = parseGuestPayload({
      ...basePayload,
      bulkData: { ...bulkData, stylePresetId: 'ivory' },
    });

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.payload.bulkData).toMatchObject({
      ...bulkData,
      stylePresetId: 'ivory',
    });
  });

  it.each([undefined, 'unknown', null, 123])(
    '없는 또는 잘못된 프리셋 ID %s를 생략한다',
    stylePresetId => {
      const result = parseGuestPayload({
        ...basePayload,
        bulkData: { ...bulkData, stylePresetId },
      });

      expect(result.ok).toBe(true);
      if (!result.ok) return;
      expect(result.payload.bulkData).not.toHaveProperty('stylePresetId');
    }
  );
  it('직접 입력한 공유 제목의 저장 형식을 게스트 메타데이터까지 보존한다', () => {
    const shareUrl = {
      titleFormat: 'raw',
      title: '카카오 제목',
      urlTitle: '소중한 분들을 초대합니다.',
      description: '',
      urlDescription: '',
      images: [],
      urlImage: [],
      showLocationButton: false,
    };
    const result = parseGuestPayload({ ...basePayload, shareUrl, blocks: [] });

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.payload.shareUrl).toMatchObject(shareUrl);
  });

  it('유효한 payload를 정규화된 payload로 반환한다', () => {
    const result = parseGuestPayload({
      ...basePayload,
      blocks: [
        {
          id: 'greeting-block-id',
          type: 'wedding',
          component: 'greeting',
          props: {
            title: '초대합니다',
          },
        },
      ],
    });

    expect(result.ok).toBe(true);
    if (!result.ok) return;

    expect(result.warnings).toEqual([]);
    expect(result.payload.bulkData.isZoom).toBe(false);
    expect(result.payload.blocks).toHaveLength(1);
    expect(result.payload.blocks[0].props).toMatchObject({
      title: '초대합니다',
      checkedSubTitle: true,
      subTitle: 'INVITATION',
    });
  });

  it('이전 초대장에 저장되지 않은 배경 질감 필드를 생략한다', () => {
    const result = parseGuestPayload(basePayload);

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.payload.bulkData).not.toHaveProperty('backgroundTexture');
  });

  it('renderHints가 있으면 optional 힌트로 정규화한다', () => {
    const result = parseGuestPayload({
      ...basePayload,
      renderHints: {
        schemaVersion: 999,
        fonts: ['Pretendard', 'Pretendard', '', 123],
        primaryImageFileIds: ['drive-image-file-id-123', null],
        aboveTheFoldBlockIds: ['block-1', 'block-1', 'block-2'],
      },
    });

    expect(result.ok).toBe(true);
    if (!result.ok) return;

    expect(result.payload.renderHints).toEqual({
      schemaVersion: 1,
      fonts: ['Pretendard'],
      primaryImageFileIds: ['drive-image-file-id-123'],
      aboveTheFoldBlockIds: ['block-1', 'block-2'],
    });
  });

  it('일부 block이 유효하지 않아도 전체 payload는 통과시키고 해당 block만 제외한다', () => {
    const result = parseGuestPayload({
      ...basePayload,
      blocks: [
        {
          id: 'valid-gallery-id',
          type: 'wedding',
          component: 'gallery',
          props: {},
        },
        {
          id: 'unknown-id',
          type: 'wedding',
          component: 'unknownComponent',
          props: {},
        },
      ],
    });

    expect(result.ok).toBe(true);
    if (!result.ok) return;

    expect(result.payload.blocks).toHaveLength(1);
    expect(result.payload.blocks[0].id).toBe('valid-gallery-id');
    expect(result.warnings).toEqual([
      {
        code: 'unknown_component',
        index: 1,
        blockId: 'unknown-id',
        component: 'unknownComponent',
      },
    ]);
  });

  it('최상위 blocks가 배열이 아니면 실패한다', () => {
    expect(
      parseGuestPayload({
        ...basePayload,
        blocks: 'not-array',
      })
    ).toEqual({
      ok: false,
      reason: 'blocks_not_array',
    });
  });

  it('최상위 bgm 구조가 잘못되면 실패한다', () => {
    expect(
      parseGuestPayload({
        ...basePayload,
        bgm: {
          selectedBgmId: null,
        },
      })
    ).toEqual({
      ok: false,
      reason: 'invalid_bgm',
    });
  });
});
