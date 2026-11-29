// 인쇄 직전에 화면을 인쇄용 상태로 맞춘다.
// 1) 접혀 있는 블록(예: 인터뷰 더 읽어보기)을 펼쳐 내용이 빠지지 않게 하고
// 2) 웹폰트와 이미지가 준비될 때까지 기다린 뒤 인쇄 창을 열게 한다.
export const PRINT_READY_TIMEOUT_MS = 4000;

const MAX_EXPAND_CLICKS = 20;

function withTimeout(promise: Promise<unknown>, timeoutMs: number) {
  return Promise.race([
    promise.catch(() => undefined),
    new Promise<void>(resolve => {
      setTimeout(resolve, timeoutMs);
    }),
  ]);
}

/** aria-expanded="false"인 토글만 눌러 접힌 내용을 펼친다(공유·저장 등 부수 효과 없음). */
export function expandPrintSections(doc: Document, maxClicks = MAX_EXPAND_CLICKS) {
  const root = doc.querySelector('#preview-container') ?? doc.body;
  if (!root) return 0;

  let clicked = 0;
  const seen = new Set<HTMLButtonElement>();
  // 펼친 결과 새로 생긴 토글도 처리하기 위해 두 번 훑는다.
  for (let pass = 0; pass < 2; pass += 1) {
    const collapsed = Array.from(
      root.querySelectorAll<HTMLButtonElement>('button[aria-expanded="false"]')
    ).filter(button => !seen.has(button));
    if (collapsed.length === 0) break;

    for (const button of collapsed) {
      if (clicked >= maxClicks) return clicked;
      seen.add(button);
      button.click();
      clicked += 1;
    }
  }

  return clicked;
}

function waitForFonts(doc: Document) {
  const fonts = (doc as Document & { fonts?: { ready?: Promise<unknown> } }).fonts;
  if (!fonts?.ready) return Promise.resolve();
  return fonts.ready;
}

function waitForImages(doc: Document) {
  const root = doc.querySelector('#preview-container') ?? doc.body;
  const images = root ? Array.from(root.querySelectorAll('img')) : [];
  const pending = images.filter(image => !image.complete);
  if (pending.length === 0) return Promise.resolve();

  return Promise.all(
    pending.map(
      image =>
        new Promise<void>(resolve => {
          image.addEventListener('load', () => resolve(), { once: true });
          image.addEventListener('error', () => resolve(), { once: true });
        })
    )
  );
}

/**
 * 화면 밖 사진은 loading="lazy"라 인쇄 시점까지 로드되지 않아 빈 자리로 찍힌다.
 * 인쇄 직전에는 모두 즉시 로드하도록 바꾼다.
 */
export function eagerLoadImages(doc: Document) {
  const root = doc.querySelector('#preview-container') ?? doc.body;
  if (!root) return 0;

  let changed = 0;
  root.querySelectorAll('img').forEach(image => {
    if (image.complete || image.loading === 'eager') return;
    image.loading = 'eager';
    changed += 1;
  });
  return changed;
}

function nextPaint(doc: Document) {
  return new Promise<void>(resolve => {
    const view = doc.defaultView;
    if (!view?.requestAnimationFrame) {
      setTimeout(resolve, 0);
      return;
    }
    view.requestAnimationFrame(() => setTimeout(resolve, 0));
  });
}

export async function prepareInvitationPrint(
  doc: Document = document,
  timeoutMs = PRINT_READY_TIMEOUT_MS
) {
  const expanded = expandPrintSections(doc);
  eagerLoadImages(doc);
  await withTimeout(
    Promise.all([waitForFonts(doc), waitForImages(doc)]),
    timeoutMs
  );
  // 펼친 블록이 레이아웃에 반영된 뒤에 인쇄하도록 한 프레임 더 기다린다.
  if (expanded > 0) await nextPaint(doc);
}
