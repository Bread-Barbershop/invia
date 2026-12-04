import { track } from '@vercel/analytics';

/**
 * invia 커스텀 이벤트 계측 헬퍼.
 *
 * - 이벤트 이름과 속성 키는 아래 표에 적힌 것만 허용한다. 표에 없는 키는 버린다.
 * - 속성 값은 boolean·유한한 number·짧은 문자열만 허용하고, 이메일 주소·URL·경로
 *   조각·쿼리 문자열처럼 개인을 식별할 수 있는 값은 버린다.
 * - 이름·연락처·계좌·주소, 초대장/하객 식별자(`/i/...`, `/guest/...` 등)는 어떤
 *   이벤트에도 담지 않는다. 여기에 넣어도 전송 전에 걸러진다.
 */

/** 홈에서 갤러리로 이동한 링크의 위치. */
export type HomeGalleryClickSource = 'hero_cta' | 'quick_link' | 'header_nav';

export type AnalyticsEvents = {
  /** 홈(`/`)에서 갤러리(`/gallery`)로 이동하는 링크를 눌렀을 때. */
  home_gallery_click: { source: HomeGalleryClickSource };
  /** 갤러리(`/gallery`)에서 템플릿 미리보기 모달을 열었을 때. 공개 템플릿 메타만 담는다. */
  template_preview_open: { template_id: string; category: string };
  /** 1340px 이상 화면에서 `/editor`의 편집기가 실제로 열렸을 때. 좁은 화면 안내에서는 기록하지 않는다. */
  editor_entry: { has_template: boolean };
};

export type AnalyticsEventName = keyof AnalyticsEvents;
export type AnalyticsPropertyValue = string | number | boolean;

const ALLOWED_PROPERTY_KEYS: {
  [K in AnalyticsEventName]: readonly (keyof AnalyticsEvents[K])[];
} = {
  home_gallery_click: ['source'],
  template_preview_open: ['template_id', 'category'],
  editor_entry: ['has_template'],
};

/** 속성 값 길이 상한. 공개 템플릿 id·분류 이름은 이보다 짧다. */
export const ANALYTICS_PROPERTY_VALUE_MAX_LENGTH = 64;

/** 개인을 식별할 수 있는 값의 흔적: 이메일, URL, 초대장/하객 경로, 쿼리 문자열. */
const UNSAFE_PROPERTY_VALUE_PATTERN = /@|:\/\/|\/i\/|\/guest\/|^\/|[?&=#]/i;

/** 계측 속성으로 보내도 되는 값인지 판단한다. */
export function isSafeAnalyticsPropertyValue(
  value: unknown
): value is AnalyticsPropertyValue {
  if (typeof value === 'boolean') return true;
  if (typeof value === 'number') return Number.isFinite(value);
  if (typeof value !== 'string') return false;

  const trimmed = value.trim();
  if (trimmed.length === 0) return false;
  if (trimmed.length > ANALYTICS_PROPERTY_VALUE_MAX_LENGTH) return false;

  return !UNSAFE_PROPERTY_VALUE_PATTERN.test(trimmed);
}

/** 이벤트별 허용 키만 남기고, 안전하지 않은 값은 버린 속성 묶음을 만든다. */
export function sanitizeAnalyticsProperties(
  event: AnalyticsEventName,
  properties: Record<string, unknown> = {}
): Record<string, AnalyticsPropertyValue> {
  const allowedKeys: readonly string[] = ALLOWED_PROPERTY_KEYS[event];
  const safe: Record<string, AnalyticsPropertyValue> = {};

  for (const key of allowedKeys) {
    const value = properties[key];
    if (!isSafeAnalyticsPropertyValue(value)) continue;
    safe[key] = typeof value === 'string' ? value.trim() : value;
  }

  return safe;
}

/** 이벤트 1건을 보낸다. 서버 렌더에서는 아무 것도 하지 않는다. */
export function trackAnalyticsEvent<K extends AnalyticsEventName>(
  event: K,
  properties: AnalyticsEvents[K]
): void {
  if (typeof window === 'undefined') return;

  // 실제 전송은 app/layout.tsx의 <Analytics />가 맡는다.
  track(event, sanitizeAnalyticsProperties(event, properties));
}

export function trackHomeGalleryClick(source: HomeGalleryClickSource): void {
  trackAnalyticsEvent('home_gallery_click', { source });
}

export function trackTemplatePreviewOpen(template: {
  id: string;
  type: string;
}): void {
  trackAnalyticsEvent('template_preview_open', {
    template_id: template.id,
    category: template.type,
  });
}

export function trackEditorEntry(hasTemplate: boolean): void {
  trackAnalyticsEvent('editor_entry', { has_template: hasTemplate });
}
