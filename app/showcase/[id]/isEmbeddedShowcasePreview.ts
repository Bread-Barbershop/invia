/**
 * 갤러리·홈의 미리보기 모달은 /showcase/:id를 iframe으로 띄운다.
 * 그 안에서는 초대장만 보여야 하므로 사이트 바를 숨긴다. (NEW-36)
 */
export function isEmbeddedShowcasePreview() {
  if (typeof window === 'undefined') return false;
  return window.self !== window.top;
}
