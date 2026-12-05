import { track } from '@vercel/analytics';

import {
  ANALYTICS_PROPERTY_VALUE_MAX_LENGTH,
  isSafeAnalyticsPropertyValue,
  sanitizeAnalyticsProperties,
  trackEditorEntry,
  trackHomeGalleryClick,
  trackTemplatePreviewOpen,
} from './analytics';

jest.mock('@vercel/analytics', () => ({ track: jest.fn() }));

const mockedTrack = jest.mocked(track);

describe('커스텀 이벤트 계측 헬퍼', () => {
  beforeEach(() => {
    mockedTrack.mockClear();
  });

  it('홈→갤러리 클릭은 위치 속성만 담아 보낸다', () => {
    trackHomeGalleryClick('quick_link');

    expect(mockedTrack).toHaveBeenCalledWith('home_gallery_click', {
      source: 'quick_link',
    });
  });

  it('템플릿 미리보기는 공개 템플릿 메타만 담아 보낸다', () => {
    trackTemplatePreviewOpen({ id: 'showcase-40', type: 'seminar' });

    expect(mockedTrack).toHaveBeenCalledWith('template_preview_open', {
      template_id: 'showcase-40',
      category: 'seminar',
    });
  });

  it('편집기 진입은 has_template 값만 담아 보낸다', () => {
    trackEditorEntry(true);

    expect(mockedTrack).toHaveBeenCalledWith('editor_entry', {
      has_template: true,
    });
  });

  it('이벤트 표에 없는 속성 키는 버린다', () => {
    const properties = sanitizeAnalyticsProperties('editor_entry', {
      has_template: false,
      name: '홍길동',
      phone: '010-0000-0000',
      account: '110-123-456789',
      address: '서울시 강남구',
      invitation_url: '/i/abc123',
    });

    expect(properties).toEqual({ has_template: false });
  });

  it('이메일·URL·경로·쿼리처럼 개인을 식별할 수 있는 값은 버린다', () => {
    expect(
      sanitizeAnalyticsProperties('template_preview_open', {
        template_id: '/i/abc123',
        category: 'guest@example.com',
      })
    ).toEqual({});
    expect(
      sanitizeAnalyticsProperties('home_gallery_click', {
        source: 'https://invia.co.kr/gallery?utm=1',
      })
    ).toEqual({});
    expect(
      sanitizeAnalyticsProperties('template_preview_open', {
        template_id: '/guest/abc',
        category: 'wedding',
      })
    ).toEqual({ category: 'wedding' });
  });

  it('식별자 값이 섞여 들어와도 이벤트는 안전한 속성만 보낸다', () => {
    trackTemplatePreviewOpen({ id: '/i/abc123', type: 'wedding' });

    expect(mockedTrack).toHaveBeenCalledWith('template_preview_open', {
      category: 'wedding',
    });
  });

  it('너무 길거나 빈 문자열, 유한하지 않은 숫자는 값으로 쓰지 않는다', () => {
    expect(isSafeAnalyticsPropertyValue('a'.repeat(ANALYTICS_PROPERTY_VALUE_MAX_LENGTH))).toBe(
      true
    );
    expect(
      isSafeAnalyticsPropertyValue(
        'a'.repeat(ANALYTICS_PROPERTY_VALUE_MAX_LENGTH + 1)
      )
    ).toBe(false);
    expect(isSafeAnalyticsPropertyValue('   ')).toBe(false);
    expect(isSafeAnalyticsPropertyValue(Number.NaN)).toBe(false);
    expect(isSafeAnalyticsPropertyValue(null)).toBe(false);
  });
});
