import 'server-only';

type DriveErrorContext = Record<string, boolean | number | string | undefined>;

function getHttpStatus(error: unknown, fallbackStatus?: number): number | undefined {
  if (typeof fallbackStatus === 'number') return fallbackStatus;

  if (error instanceof Error) {
    const match = error.message.match(/:\s*(\d{3})$/);
    if (match?.[1]) return Number(match[1]);
  }

  const candidate = error as { status?: unknown; code?: unknown };
  const status = candidate?.status ?? candidate?.code;
  return typeof status === 'number' ? status : undefined;
}

/**
 * Google Drive 작업 실패를 서버 로그로 남긴다.
 * 인증·잘못된 요청처럼 사용자가 되돌릴 수 있는 4xx 응답은 기록하지 않고,
 * 5xx 응답만 작업명·상태 코드와 함께 남긴다.
 */
export function captureDriveError(params: {
  error: unknown;
  operation: string;
  status?: number;
  context?: DriveErrorContext;
}) {
  const status = getHttpStatus(params.error, params.status);

  // Authentication and invalid-request responses are expected user recovery paths.
  if (status !== undefined && status < 500) return;

  const error =
    params.error instanceof Error
      ? params.error
      : new Error(`Google Drive operation failed: ${params.operation}`);

  console.error('[drive-error]', {
    operation: params.operation,
    errorSource: 'google_drive',
    httpStatus: status,
    message: error.message,
    ...params.context,
  });
}
