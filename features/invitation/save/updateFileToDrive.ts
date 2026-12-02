import {
  DriveNetworkError,
  isFetchNetworkFailure,
  withDriveNetworkRetry,
} from './driveNetworkError';

type UpdateFileToDriveOptions = {
  // 호출부가 자체적으로 재시도하는 경우(예: retryPatchFailedOnce)에는 0으로 끈다.
  networkRetries?: number;
};

export async function updateFileToDrive(
  file: File,
  fileId: string,
  accessToken: string,
  options: UpdateFileToDriveOptions = {}
) {
  const boundary = '-------314159265358979323846';

  const body = await buildMultipartBodyForUpdate(file, boundary);

  // 파일 내용을 같은 fileId로 덮어쓰는 PATCH는 멱등이라 네트워크가 잠깐 끊겼을 때
  // 짧은 백오프로 다시 보내도 안전하다.
  const res = await withDriveNetworkRetry(
    () => requestUpdateFile(fileId, accessToken, boundary, body),
    { retries: options.networkRetries }
  );

  if (!res.ok) {
    throw new Error(`Drive update failed: ${res.status}`);
  }

  const { id, name } = await res.json();
  return { fileId: id, name };
}

async function requestUpdateFile(
  fileId: string,
  accessToken: string,
  boundary: string,
  body: Blob
): Promise<Response> {
  try {
    return await fetch(
      `https://www.googleapis.com/upload/drive/v3/files/${fileId}?uploadType=multipart`,
      {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': `multipart/related; boundary=${boundary}`,
        },
        body,
      }
    );
  } catch (error) {
    if (isFetchNetworkFailure(error)) {
      // 네트워크가 끊긴 실패는 HTTP 상태가 없어서 호출부가 종류를 알 수 없다.
      // 재시도·사용자 안내가 가능하도록 도메인 오류로 바꿔 던진다.
      throw new DriveNetworkError('Drive update failed: network', {
        cause: error,
      });
    }
    throw error;
  }
}

async function buildMultipartBodyForUpdate(
  file: File,
  boundary: string
): Promise<Blob> {
  const delimiter = `\r\n--${boundary}\r\n`;
  const closeDelimiter = `\r\n--${boundary}--`;

  const metadata = {
    name: file.name,
    mimeType: file.type,
  };

  const encoder = new TextEncoder();

  const fileBuffer = await file.arrayBuffer();

  const metadataPart = encoder.encode(
    delimiter +
      'Content-Type: application/json; charset=UTF-8\r\n\r\n' +
      JSON.stringify(metadata) +
      delimiter +
      `Content-Type: ${file.type}\r\n\r\n`
  );

  const closePart = encoder.encode(closeDelimiter);

  return new Blob([metadataPart, fileBuffer, closePart]);
}
