type ChunkElement = HTMLScriptElement | HTMLLinkElement;

/** 받는 중인 파일. 끝나면 성공 여부를 알린다. */
const loading = new Map<string, Promise<boolean>>();
/** 받지 못한 파일. 다시 요청할 때 넣을 새 태그를 들고 있는다. */
const failed = new Map<string, ChunkElement>();
/** 로더가 직접 요청한 파일. 다시 시도할 때도 이어서 쓴다. */
const requestedBy = new WeakMap<() => Promise<unknown>, Set<string>>();

const urlOf = (element: ChunkElement) =>
  element instanceof HTMLScriptElement ? element.src : element.href;

/** 한 번 실행을 시도한 script는 복제해도 다시 요청하지 않아 새로 만든다. */
function createSameTag(element: ChunkElement) {
  const next = document.createElement(element.localName) as ChunkElement;
  for (const { name, value } of element.attributes) {
    next.setAttribute(name, value);
  }
  next.onload = element.onload;
  return next;
}

function watch(element: ChunkElement) {
  const url = urlOf(element);
  const next = createSameTag(element);
  // CSS는 런타임이 onload로 완료를 확인하므로 원래 처리도 이어서 부른다.
  const notifyRuntime = element.onload;

  loading.set(
    url,
    new Promise(resolve => {
      element.onload = event => {
        loading.delete(url);
        notifyRuntime?.call(element, event);
        resolve(true);
      };
      // 런타임의 onerror를 대신한다. 원래 처리가 불리면 실패가 굳어 버린다.
      element.onerror = () => {
        loading.delete(url);
        element.remove();
        failed.set(url, next);
        // 같은 파일을 기다리는 다른 화면도 연결이 돌아오면 이어지게 한다.
        window.addEventListener('online', requestFailedChunks, { once: true });
        resolve(false);
      };
    })
  );
}

function requestFailedChunks() {
  const elements = [...failed.values()];
  failed.clear();
  for (const element of elements) {
    watch(element);
    document.head.appendChild(element);
  }
}

/**
 * import()가 파일을 받지 못해도 다음 호출에서 다시 받을 수 있게 한다.
 *
 * Next.js 16.1의 Turbopack 런타임은 실패한 파일을 기억해, 같은 import()를 다시
 * 불러도 요청 없이 곧바로 실패시킨다. 그래서 런타임에 실패를 알리지 않고 대기
 * 상태로 둔 뒤, 다음 호출 때 같은 파일을 새로 요청해 그 대기를 끝낸다.
 *
 * 런타임이 실패를 스스로 지우는 Next.js 16.3 이상으로 올리면 지워도 된다.
 */
export function loadRecoverably<T>(loader: () => Promise<T>): Promise<T> {
  if (typeof document === 'undefined') return loader();

  requestFailedChunks();

  const ownUrls = requestedBy.get(loader) ?? new Set<string>();
  requestedBy.set(loader, ownUrls);

  const lastElement = document.head.lastElementChild;
  const loaded = loader();

  // 런타임은 import()를 부르는 즉시 필요한 태그를 head 끝에 붙인다.
  let added = lastElement
    ? lastElement.nextElementSibling
    : document.head.firstElementChild;
  for (; added; added = added.nextElementSibling) {
    if (
      (added instanceof HTMLScriptElement && added.src) ||
      (added instanceof HTMLLinkElement && added.rel === 'stylesheet')
    ) {
      watch(added);
      ownUrls.add(urlOf(added));
    }
  }

  return new Promise((resolve, reject) => {
    const rejectUnless = (succeeded: boolean) => {
      if (!succeeded)
        reject(new Error('화면에 필요한 파일을 받지 못했습니다.'));
    };
    loaded.then(resolve, reject);

    // 직접 요청한 파일은 하나만 실패해도 나머지를 기다리지 않고 알린다.
    for (const url of ownUrls) void loading.get(url)?.then(rejectUnless);

    // 다른 창이 먼저 요청한 파일은 함께 쓰는지 알 수 없다. 상관없는 실패를
    // 오류로 보이지 않도록, 모두 끝나고 화면이 준비될 틈을 준 뒤에 알린다.
    void Promise.all(loading.values()).then(results => {
      setTimeout(() => rejectUnless(results.every(Boolean)));
    });
  });
}
