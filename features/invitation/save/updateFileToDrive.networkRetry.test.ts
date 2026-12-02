/**
 * @jest-environment node
 */

import { DriveNetworkError, isDriveNetworkError } from './driveNetworkError';
import { updateFileToDrive } from './updateFileToDrive';

const file = new File(['{"title":"초대장"}'], 'data.json', {
  type: 'application/json',
});

function okResponse(body: unknown) {
  return {
    ok: true,
    status: 200,
    json: async () => body,
  } as unknown as Response;
}

describe('updateFileToDrive 네트워크 실패 처리', () => {
  const originalFetch = global.fetch;

  afterEach(() => {
    global.fetch = originalFetch;
    jest.restoreAllMocks();
  });

  it('일시적 Failed to fetch 뒤 다시 시도해 성공하면 정상 결과를 돌려준다', async () => {
    const fetchMock = jest
      .fn()
      .mockRejectedValueOnce(new TypeError('Failed to fetch'))
      .mockResolvedValueOnce(okResponse({ id: 'file-1', name: 'data.json' }));
    global.fetch = fetchMock as unknown as typeof fetch;

    const result = await updateFileToDrive(file, 'file-1', 'token');

    expect(result).toEqual({ fileId: 'file-1', name: 'data.json' });
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('재시도 후에도 실패하면 원인을 담은 DriveNetworkError를 던진다', async () => {
    const networkError = new TypeError('Failed to fetch');
    const fetchMock = jest.fn().mockRejectedValue(networkError);
    global.fetch = fetchMock as unknown as typeof fetch;

    await expect(
      updateFileToDrive(file, 'file-1', 'token')
    ).rejects.toMatchObject({
      name: 'DriveNetworkError',
      message: 'Drive update failed: network',
      code: 'drive_network_unavailable',
      cause: networkError,
    });
    // 최초 1회 + 네트워크 백오프 재시도 2회
    expect(fetchMock).toHaveBeenCalledTimes(3);
  });

  it('401 같은 HTTP 오류는 네트워크 재시도 없이 바로 실패한다', async () => {
    const fetchMock = jest.fn().mockResolvedValue({
      ok: false,
      status: 401,
      json: async () => ({}),
    } as unknown as Response);
    global.fetch = fetchMock as unknown as typeof fetch;

    await expect(updateFileToDrive(file, 'file-1', 'token')).rejects.toThrow(
      'Drive update failed: 401'
    );
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('사용자가 취소한 요청은 재시도하지 않는다', async () => {
    const abort = new DOMException('The operation was aborted.', 'AbortError');
    const fetchMock = jest.fn().mockRejectedValue(abort);
    global.fetch = fetchMock as unknown as typeof fetch;

    await expect(updateFileToDrive(file, 'file-1', 'token')).rejects.toBe(
      abort
    );
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('호출부가 재시도를 직접 할 때는 networkRetries 0으로 한 번만 보낸다', async () => {
    const fetchMock = jest
      .fn()
      .mockRejectedValue(new TypeError('Failed to fetch'));
    global.fetch = fetchMock as unknown as typeof fetch;

    const error = await updateFileToDrive(file, 'file-1', 'token', {
      networkRetries: 0,
    }).catch((caught: unknown) => caught);

    expect(isDriveNetworkError(error)).toBe(true);
    expect(error).toBeInstanceOf(DriveNetworkError);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});
