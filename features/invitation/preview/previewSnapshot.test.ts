import { guestReadingPoster } from '@/features/invitation/reading/readingPoster';
import { useBgmStore } from '@/components/organisms/bgm/store/useBgmStore';
import { useEditorStore } from '@/shared/store/editorStore/useEditorStore';

import { createPreviewSnapshot, parsePreviewSnapshot } from './previewSnapshot';

describe('저장 전 초대장 미리보기 데이터', () => {
  const createUrl = jest.fn(() => 'blob:local-preview-photo');
  const revokeUrl = jest.fn();
  const originalCreate = URL.createObjectURL;
  const originalRevoke = URL.revokeObjectURL;
  beforeEach(() => {
    URL.createObjectURL = createUrl;
    URL.revokeObjectURL = revokeUrl;
    useEditorStore.getState().reset();
    useBgmStore.getState().reset();
    jest.clearAllMocks();
  });
  afterEach(() => {
    useEditorStore.getState().reset();
    useBgmStore.getState().reset();
    URL.createObjectURL = originalCreate;
    URL.revokeObjectURL = originalRevoke;
  });

  it('reflows visible draft cover roles even when the opening is disabled', () => {
    const { snapshot, dispose } = createPreviewSnapshot(
      'data:image/webp;base64,cover',
      [
        { type: 'Textbox', id: 'text-1781771498353', text: 'Guest One' },
        { type: 'Textbox', id: 'wedding_02_kor-bride', text: 'Guest Two' },
        { type: 'Textbox', id: 'text-1781771141547', text: 'June 23' },
        { type: 'Textbox', id: 'text-1781770854585', text: 'Wedding' },
        {
          type: 'Textbox',
          id: 'text-1781770219122',
          text: 'Hidden',
          visible: false,
        },
        {
          type: 'Image',
          src: 'blob:raw-cover-photo',
          slot: { filled: true, aspectMode: 'cover' },
          slotFrameAngle: 0,
          slotFrameLeft: 187.5,
          slotFrameTop: 390,
          slotFrameWidth: 220,
          slotFrameHeight: 240,
        },
      ],
      'wedding'
    );
    const parsed = parsePreviewSnapshot(JSON.parse(JSON.stringify(snapshot)))!;
    expect(parsed.openingDesign).toBeUndefined();
    expect(parsed.payload.mainPoster.objects).toEqual([]);
    expect(guestReadingPoster(parsed.payload, parsed.readingDesign)).toEqual({
      title: 'Guest One · Guest Two',
      occasion: 'Wedding',
      date: 'June 23',
      photoCrop: {
        x: 77.5 / 375,
        y: 270 / 812,
        width: 220 / 375,
        height: 240 / 812,
      },
      venue: undefined,
    });
    expect(JSON.stringify(parsed)).not.toMatch(/Hidden|raw-cover-photo/);
    dispose();
  });

  it('redacts reading and opening projections at both ends of the privacy boundary', () => {
    const state = useEditorStore.getState();
    state.updateInvitationEffects({ opening: 'birthdayPost' });
    state.setInvitationPrivacy({
      enabled: true,
      eventDate: '2020-01-01',
      fields: ['poster'],
    });
    const { snapshot, dispose } = createPreviewSnapshot(
      'data:image/webp;base64,cover',
      [{ type: 'Textbox', id: 'firstBirthday_09-98', text: 'Private Family' }],
      'firstBirthday'
    );
    expect(snapshot.readingDesign).toBeUndefined();
    expect(snapshot.openingDesign).toBeUndefined();
    const parsed = parsePreviewSnapshot({
      ...snapshot,
      readingDesign: { posterTitle: 'Private Family' },
      openingDesign: { posterTitle: 'Private Family' },
    });
    expect(parsed?.readingDesign).toBeUndefined();
    expect(parsed?.openingDesign).toBeUndefined();
    dispose();
  });

  it('본문이 없는 우편 미리보기에 표지 행사 종류와 수동 우표 영역을 전달한다', () => {
    const state = useEditorStore.getState();
    const crop = { x: 0.1, y: 0.2, width: 0.3, height: 0.4 };
    state.updateInvitationEffects({
      opening: 'birthdayPost',
      openingStampCrop: crop,
    });
    const { snapshot, dispose } = createPreviewSnapshot(
      'data:image/webp;base64,cover',
      [],
      'seminar'
    );

    const parsed = parsePreviewSnapshot(JSON.parse(JSON.stringify(snapshot)));

    expect(parsed?.openingDesign?.posterEventType).toBe('seminar');
    expect(
      parsed?.payload.bulkData.invitationEffects?.openingStampCrop
    ).toEqual(crop);
    dispose();
  });

  it('비공개가 시작된 미리보기에는 저장한 우표 영역을 공유하지 않는다', () => {
    const state = useEditorStore.getState();
    const crop = { x: 0.1, y: 0.2, width: 0.3, height: 0.4 };
    state.updateInvitationEffects({
      opening: 'birthdayPost',
      openingStampCrop: crop,
    });
    state.setInvitationPrivacy({
      enabled: true,
      eventDate: '2020-01-01',
      fields: ['media'],
    });
    const { snapshot, dispose } = createPreviewSnapshot(
      'data:image/webp;base64,cover',
      [],
      'wedding'
    );

    expect(snapshot.payload.bulkData.invitationEffects).toEqual({
      opening: 'birthdayPost',
    });
    expect(
      useEditorStore.getState().invitationEffects?.openingStampCrop
    ).toEqual(crop);
    dispose();
  });

  it('현재 포스터·본문·미업로드 사진을 복사하고 원본 File과 편집 상태를 보존한다', () => {
    const file = new File(['photo'], 'our-photo.webp', { type: 'image/webp' });
    const state = useEditorStore.getState();
    state.addBlock('wedding', 'gallery', 'photos');
    state.updateBlock('photos', { images: [file, file] });
    const original = useEditorStore.getState().block;
    const { snapshot, dispose } = createPreviewSnapshot(
      'data:image/webp;base64,current'
    );
    expect(snapshot.payload.mainPoster.thumbnailFileId).toBe(
      'data:image/webp;base64,current'
    );
    expect(snapshot.payload.blocks[0].props).toMatchObject({
      images: ['blob:local-preview-photo', 'blob:local-preview-photo'],
    });
    expect(createUrl).toHaveBeenCalledTimes(1);
    expect(useEditorStore.getState().block).toBe(original);
    expect((original[0].props as { images: unknown[] }).images[0]).toBe(file);
    dispose();
    dispose();
    expect(revokeUrl).toHaveBeenCalledTimes(1);
  });

  it('프리셋 ID를 원본 스타일과 함께 미리보기로 전달하고 초기화한다', () => {
    const state = useEditorStore.getState();
    const originalTitle = state.titleData;
    state.setStylePresetId('ivory');
    const { snapshot, dispose } = createPreviewSnapshot(
      'data:image/png;base64,one'
    );

    expect(snapshot.payload.bulkData.stylePresetId).toBe('ivory');
    expect(snapshot.payload.bulkData.titleData).toEqual(originalTitle);
    expect(useEditorStore.getState().titleData).toBe(originalTitle);
    state.reset();
    expect(useEditorStore.getState().stylePresetId).toBeUndefined();
    dispose();
  });

  it('하객 미리보기에 편집된 오프닝 문구와 사진 영역만 전달한다', () => {
    useEditorStore.getState().updateInvitationEffects({ opening: 'gift' });
    const { snapshot, dispose } = createPreviewSnapshot(
      'data:image/png;base64,cover',
      [
        { type: 'Textbox', id: 'firstBirthday_03-8', text: '하연의 첫 생일' },
        { type: 'Textbox', id: 'firstBirthday_03-9', text: '첫돌 잔치' },
        { type: 'Textbox', id: 'private-draft-id', text: '숨겨진 문구' },
        {
          type: 'Image',
          src: 'https://example.com/private-photo',
          slot: { filled: true, aspectMode: 'cover' },
          slotFrameAngle: 0,
          slotFrameLeft: 187.5,
          slotFrameTop: 391,
          slotFrameWidth: 277,
          slotFrameHeight: 304,
        },
      ]
    );
    const parsed = parsePreviewSnapshot(JSON.parse(JSON.stringify(snapshot)));

    expect(parsed?.openingDesign).toMatchObject({
      posterTitle: '하연의 첫 생일',
      posterOccasion: '첫돌 잔치',
      posterPhotoCrop: {
        x: 49 / 375,
        y: 239 / 812,
        width: 277 / 375,
        height: 304 / 812,
      },
    });
    expect(parsed?.payload.mainPoster.objects).toEqual([]);
    expect(JSON.stringify(parsed)).not.toMatch(
      /private-draft-id|private-photo/
    );
    dispose();
  });

  it('손글씨 미리보기에는 공개된 이름 역할만 전달한다', () => {
    useEditorStore
      .getState()
      .updateInvitationEffects({ opening: 'handwriting' });
    const { snapshot, dispose } = createPreviewSnapshot(
      'data:image/png;base64,cover',
      [
        {
          type: 'Textbox',
          name: 'invitation-opening:text-1781771498353',
          text: '새 신랑',
        },
        {
          type: 'Textbox',
          name: 'invitation-opening:wedding_02_kor-bride',
          text: '새 신부',
        },
        { type: 'Textbox', id: 'other-1', text: '기타 문구' },
      ]
    );

    const parsed = parsePreviewSnapshot(JSON.parse(JSON.stringify(snapshot)));

    expect(parsed?.openingDesign?.posterNames).toEqual(['새 신랑', '새 신부']);
    expect(parsed?.payload.bulkData.invitationEffects?.opening).toBe(
      'handwriting'
    );
    expect(JSON.stringify(parsed)).not.toContain('기타 문구');
    dispose();
  });

  it('다시 열 때 최신 편집값을 읽고 잘못된 전달 데이터는 거부한다', () => {
    const state = useEditorStore.getState();
    state.addBlock('wedding', 'afterParty', 'party');
    state.updateBlock('party', { venue: '저장 전 라운지' });
    const first = createPreviewSnapshot('data:image/png;base64,one');
    state.updateBlock('party', { venue: '수정한 라운지' });
    const second = createPreviewSnapshot('data:image/png;base64,two');
    expect(first.snapshot.payload.blocks[0].props).toMatchObject({
      venue: '저장 전 라운지',
    });
    expect(
      parsePreviewSnapshot(second.snapshot)?.payload.blocks[0].props
    ).toMatchObject({ venue: '수정한 라운지' });
    expect(
      parsePreviewSnapshot({ payload: {}, previewFolderId: '' })
    ).toBeNull();
    expect(
      parsePreviewSnapshot({
        ...second.snapshot,
        localAudioSrc: 'javascript:alert(1)',
      })?.localAudioSrc
    ).toBeNull();
    first.dispose();
    second.dispose();
  });
});
