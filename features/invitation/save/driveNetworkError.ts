// Google Drive로 보내는 fetch가 일시적인 네트워크 문제로 끊겼을 때 쓰는 공통 유틸이다.
// 브라우저는 연결이 끊기면 `TypeError: Failed to fetch`(Safari는 `Load failed`)를 던지는데,
// 이 예외에는 HTTP 상태 코드가 없어서 기존 재시도 로직(401·5xx)이 재시도하지 못하고
// 그대로 저장 실패로 전파됐다. (Sentry: `TypeError: Failed to fetch (www.googleapis.com)`)

export const DRIVE_NETWORK_ERROR_CODE = 'drive_network_unavailable';

// 네트워크 문제로 저장하지 못했을 때 사용자에게 보여줄 안내 문구.
export const DRIVE_NETWORK_USER_MESSAGE =
  '인터넷 연결 또는 Google Drive 통신이 일시적으로 불안정해 저장하지 못했어요. 잠시 후 다시 시도해 주세요.';

export class DriveNetworkError extends Error {
  readonly code = DRIVE_NETWORK_ERROR_CODE;

  constructor(
    message = 'Drive request failed by network',
    options?: { cause?: unknown }
  ) {
    super(message, options);
    this.name = 'DriveNetworkError';
  }
}

export function isDriveNetworkError(
  error: unknown
): error is DriveNetworkError {
  return (
    error instanceof DriveNetworkError ||
    (typeof error === 'object' &&
      error !== null &&
      (error as { code?: unknown }).code === DRIVE_NETWORK_ERROR_CODE)
  );
}

export function isAbortError(error: unknown): boolean {
  return (
    typeof error === 'object' &&
    error !== null &&
    (error as { name?: unknown }).name === 'AbortError'
  );
}

const NETWORK_FAILURE_PATTERN =
  /failed to fetch|load failed|networkerror|network error|fetch failed|network request failed/i;

// fetch 자체가 던진 네트워크 실패인지 판별한다. 사용자가 취소한 요청(AbortError)이나
// 일반 TypeError(속성 접근 오류 등)는 네트워크 장애가 아니므로 재시도·안내 대상에서 제외한다.
export function isFetchNetworkFailure(error: unknown): boolean {
  if (isDriveNetworkError(error)) return true;
  if (isAbortError(error)) return false;

  if (typeof error === 'object' && error !== null) {
    const { name, message } = error as { name?: unknown; message?: unknown };
    if (name === 'NetworkError') return true;
    if (typeof message === 'string' && NETWORK_FAILURE_PATTERN.test(message)) {
      return true;
    }
  }

  return false;
}

// fetch 직접 호출 경계에서만 브라우저 네트워크 예외를 DriveNetworkError로 정규화한다.
export async function fetchWithDriveNetworkError(
  input: RequestInfo | URL,
  init?: RequestInit,
  message = DRIVE_NETWORK_USER_MESSAGE
): Promise<Response> {
  try {
    return await fetch(input, init);
  } catch (error) {
    if (isFetchNetworkFailure(error) && !isDriveNetworkError(error)) {
      throw new DriveNetworkError(message, { cause: error });
    }
    throw error;
  }
}

export type DriveNetworkRetryOptions = {
  // 최초 시도 이후 추가로 시도할 횟수. 기본 2회(총 3회 시도).
  retries?: number;
  baseDelayMs?: number;
  sleep?: (ms: number) => Promise<void>;
};

const defaultSleep = (ms: number) =>
  new Promise<void>(resolve => setTimeout(resolve, ms));

// 멱등한 요청(PATCH로 같은 파일 내용 덮어쓰기, 읽기)만 감싸서 쓴다.
// 일시적 네트워크 실패일 때만 짧은 백오프로 다시 시도하고, 그 외 오류는 바로 올려보낸다.
export async function withDriveNetworkRetry<T>(
  run: (attempt: number) => Promise<T>,
  options: DriveNetworkRetryOptions = {}
): Promise<T> {
  const retries = options.retries ?? 2;
  const baseDelayMs = options.baseDelayMs ?? 400;
  const sleep = options.sleep ?? defaultSleep;

  let lastError: unknown;

  for (let attempt = 0; attempt <= retries; attempt += 1) {
    try {
      return await run(attempt);
    } catch (error) {
      lastError = error;

      if (!isFetchNetworkFailure(error) || attempt === retries) break;

      await sleep(baseDelayMs * 3 ** attempt);
    }
  }

  throw lastError;
}
