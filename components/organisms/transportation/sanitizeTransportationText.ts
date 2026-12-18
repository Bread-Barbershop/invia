/**
 * 교통·주차 안내에 붙여넣기 등으로 들어온 제어 문자와 대체 문자는
 * 어떤 폰트에도 글자가 없어 초대장에서 빈 네모(□)로 보입니다.
 * 화면에 의미가 없는 문자만 걸러 내고, 이모지·기호는 그대로 둡니다.
 */
const UNSAFE_GLYPHS =
  // eslint-disable-next-line no-control-regex -- 제어 문자를 걸러내는 것이 목적입니다.
  /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F-\u009F\uFFFC\uFFFD\uFEFF]/g;

export function sanitizeTransportationText(value: string): string {
  return value.replace(UNSAFE_GLYPHS, '');
}
