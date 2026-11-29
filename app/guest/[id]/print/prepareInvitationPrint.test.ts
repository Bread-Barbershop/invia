import {
  eagerLoadImages,
  expandPrintSections,
  prepareInvitationPrint,
} from './prepareInvitationPrint';

function mountInvitation(html: string) {
  document.body.innerHTML = html;
}

describe('expandPrintSections', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('접힌 토글만 눌러 내용을 펼친다', () => {
    const onExpand = jest.fn();
    mountInvitation(`
      <div id="preview-container">
        <button id="collapsed" aria-expanded="false">인터뷰 더 읽어보기</button>
        <button id="opened" aria-expanded="true">이미 펼쳐짐</button>
        <button id="plain">링크 복사</button>
      </div>
    `);
    document
      .getElementById('collapsed')
      ?.addEventListener('click', onExpand);

    expect(expandPrintSections(document)).toBe(1);
    expect(onExpand).toHaveBeenCalledTimes(1);
  });

  it('펼친 뒤 새로 생긴 토글도 함께 펼치고, 무한 반복하지 않는다', () => {
    const clicked: string[] = [];
    mountInvitation(`
      <div id="preview-container">
        <button id="first" aria-expanded="false">더 보기</button>
      </div>
    `);
    const first = document.getElementById('first') as HTMLButtonElement;
    first.addEventListener('click', () => {
      clicked.push('first');
      // 펼치면 또 다른 접힘 토글이 생기는 구조를 흉내낸다.
      const nested = document.createElement('button');
      nested.id = 'nested';
      nested.setAttribute('aria-expanded', 'false');
      nested.textContent = '더 보기';
      nested.addEventListener('click', () => clicked.push('nested'));
      first.insertAdjacentElement('afterend', nested);
      first.setAttribute('aria-expanded', 'true');
    });

    expect(expandPrintSections(document)).toBe(2);
    expect(clicked).toEqual(['first', 'nested']);
    // 실제 화면에서처럼 펼친 버튼의 aria-expanded가 true로 바뀌면 다시 누르지 않는다.
    document
      .querySelectorAll('button')
      .forEach(button => button.setAttribute('aria-expanded', 'true'));
    expect(expandPrintSections(document)).toBe(0);
  });

  it('토글이 없으면 아무것도 누르지 않는다', () => {
    mountInvitation('<div id="preview-container"><p>본문</p></div>');
    expect(expandPrintSections(document)).toBe(0);
  });
});

describe('eagerLoadImages', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('인쇄 전에 화면 밖 지연 로드 사진을 즉시 로드로 바꾼다', () => {
    mountInvitation(`
      <div id="preview-container">
        <img id="lazy" src="/a.png" loading="lazy" alt="지연" />
        <img id="plain" src="/b.png" alt="기본" />
      </div>
    `);

    expect(eagerLoadImages(document)).toBe(2);
    expect((document.getElementById('lazy') as HTMLImageElement).loading).toBe(
      'eager'
    );
    expect((document.getElementById('plain') as HTMLImageElement).loading).toBe(
      'eager'
    );
    // 이미 즉시 로드인 이미지는 다시 세지 않는다.
    expect(eagerLoadImages(document)).toBe(0);
  });
});

describe('prepareInvitationPrint', () => {
  afterEach(() => {
    document.body.innerHTML = '';
    jest.useRealTimers();
  });

  it('접힌 블록을 펼친 뒤 이미지가 모두 로드될 때까지 기다린다', async () => {
    mountInvitation(`
      <div id="preview-container">
        <button aria-expanded="false">인터뷰 더 읽어보기</button>
        <img id="poster" alt="포스터" />
      </div>
    `);
    const image = document.getElementById('poster') as HTMLImageElement;
    Object.defineProperty(image, 'complete', {
      configurable: true,
      get: () => image.dataset.done === 'true',
    });

    const ready = prepareInvitationPrint(document, 200);
    expect(document.querySelector('button')?.getAttribute('aria-expanded')).toBe(
      'false'
    );

    setTimeout(() => {
      image.dataset.done = 'true';
      image.dispatchEvent(new Event('load'));
    }, 20);

    await ready;
    // jsdom에는 fonts API가 없어도 기다림이 끝나야 한다.
    expect(image.dataset.done).toBe('true');
    expect(document.querySelector('button')).not.toBeNull();
  });

  it('이미지가 끝나지 않아도 제한 시간 뒤에 인쇄를 진행한다', async () => {
    mountInvitation(`
      <div id="preview-container">
        <img alt="포스터" />
      </div>
    `);
    const image = document.querySelector('img') as HTMLImageElement;
    Object.defineProperty(image, 'complete', {
      configurable: true,
      get: () => false,
    });

    const started = Date.now();
    await prepareInvitationPrint(document, 50);
    expect(Date.now() - started).toBeGreaterThanOrEqual(40);
  });
});
