// 초대장을 인쇄용 화면으로 여는 링크를 만든다.
// 공유 링크는 /guest/<데이터ID> 또는 짧은 링크 /i/<코드> 두 가지이고,
// 두 경로 모두 같은 위치에 /print 하위 경로를 둔다.
const PRINTABLE_PATH = /^\/(?:guest|i)\/[^/]+$/;

export function buildPrintUrl(shareUrl: string): string | null {
  let url: URL;
  try {
    url = new URL(shareUrl);
  } catch {
    return null;
  }

  const pathname = url.pathname.replace(/\/+$/, '');
  if (!PRINTABLE_PATH.test(pathname)) return null;

  url.pathname = `${pathname}/print`;
  return url.href;
}
