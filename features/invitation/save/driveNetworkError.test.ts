import {
  DRIVE_NETWORK_ERROR_CODE,
  DRIVE_NETWORK_USER_MESSAGE,
  DriveNetworkError,
  fetchWithDriveNetworkError,
  isDriveNetworkError,
  isFetchNetworkFailure,
  withDriveNetworkRetry,
} from './driveNetworkError';

describe('driveNetworkError', () => {
  describe('isFetchNetworkFailure', () => {
    it('브라우저의 Failed to fetch TypeError를 네트워크 실패로 본다', () => {
      expect(isFetchNetworkFailure(new TypeError('Failed to fetch'))).toBe(
        true
      );
    });

    it('Safari의 Load failed TypeError를 네트워크 실패로 본다', () => {
      expect(isFetchNetworkFailure(new TypeError('Load failed'))).toBe(true);
    });

    it('Firefox의 NetworkError를 네트워크 실패로 본다', () => {
      expect(
        isFetchNetworkFailure({
          name: 'NetworkError',
          message: 'NetworkError when attempting to fetch resource.',
        })
      ).toBe(true);
    });

    it('사용자가 취소한 AbortError는 재시도 대상으로 보지 않는다', () => {
      const abort = new DOMException(
        'The operation was aborted.',
        'AbortError'
      );

      expect(isFetchNetworkFailure(abort)).toBe(false);
    });

    it('HTTP 상태가 있는 일반 오류는 네트워크 실패로 보지 않는다', () => {
      expect(isFetchNetworkFailure(new Error('Drive update failed: 401'))).toBe(
        false
      );
    });

    it('일반 TypeError는 네트워크 실패로 보지 않는다', () => {
      expect(
        isFetchNetworkFailure(
          new TypeError("Cannot read properties of undefined (reading 'objects')")
        )
      ).toBe(false);
    });

    it('DriveNetworkError는 네트워크 실패로 본다', () => {
      expect(isFetchNetworkFailure(new DriveNetworkError())).toBe(true);
    });
  });

  describe('fetchWithDriveNetworkError', () => {
    const originalFetch = global.fetch;

    afterEach(() => {
      global.fetch = originalFetch;
    });

    it('fetch가 Failed to fetch TypeError를 던지면 DriveNetworkError로 정규화한다', async () => {
      global.fetch = jest.fn().mockRejectedValue(new TypeError('Failed to fetch'));

      await expect(
        fetchWithDriveNetworkError('/api/drive/saveInvitation')
      ).rejects.toMatchObject({
        name: 'DriveNetworkError',
        message: DRIVE_NETWORK_USER_MESSAGE,
      });
    });

    it('네트워크 패턴이 아닌 일반 TypeError는 그대로 올려보낸다', async () => {
      const typeError = new TypeError('Invalid request init');
      global.fetch = jest.fn().mockRejectedValue(typeError);

      await expect(
        fetchWithDriveNetworkError('/api/drive/saveInvitation')
      ).rejects.toBe(typeError);
    });
  });

  describe('isDriveNetworkError', () => {
    it('직렬화된 code를 가진 오류도 DriveNetworkError로 판별한다', () => {
      expect(isDriveNetworkError({ code: DRIVE_NETWORK_ERROR_CODE })).toBe(
        true
      );
    });

    it('다른 오류는 DriveNetworkError가 아니다', () => {
      expect(isDriveNetworkError(new Error('Drive update failed: 500'))).toBe(
        false
      );
    });
  });

  describe('withDriveNetworkRetry', () => {
    it('네트워크 실패 뒤 백오프를 두고 다시 시도해 성공한다', async () => {
      const delays: number[] = [];
      const attempts: number[] = [];
      const run = jest.fn(async (attempt: number) => {
        attempts.push(attempt);
        if (attempt < 2) throw new TypeError('Failed to fetch');
        return 'ok';
      });

      const result = await withDriveNetworkRetry(run, {
        sleep: async ms => {
          delays.push(ms);
        },
      });

      expect(result).toBe('ok');
      expect(attempts).toEqual([0, 1, 2]);
      expect(delays).toEqual([400, 1200]);
    });

    it('재시도 횟수를 다 쓰면 마지막 네트워크 오류를 그대로 던진다', async () => {
      const run = jest.fn(async () => {
        throw new TypeError('Failed to fetch');
      });

      await expect(
        withDriveNetworkRetry(run, {
          retries: 1,
          sleep: async () => {},
        })
      ).rejects.toThrow('Failed to fetch');
      expect(run).toHaveBeenCalledTimes(2);
    });

    it('네트워크 오류가 아니면 재시도하지 않고 바로 던진다', async () => {
      const run = jest.fn(async () => {
        throw new Error('Drive update failed: 401');
      });

      await expect(
        withDriveNetworkRetry(run, { sleep: async () => {} })
      ).rejects.toThrow('Drive update failed: 401');
      expect(run).toHaveBeenCalledTimes(1);
    });
  });

  it('사용자 안내 문구는 원인을 알 수 있게 한국어로 유지한다', () => {
    expect(DRIVE_NETWORK_USER_MESSAGE).toContain('Google Drive');
    expect(DRIVE_NETWORK_USER_MESSAGE).toContain('다시 시도해 주세요');
  });
});
