/**
 * @jest-environment node
 */

import { captureDriveError } from './captureDriveError';

describe('captureDriveError', () => {
  let consoleErrorSpy: jest.SpiedFunction<typeof console.error>;

  beforeEach(() => {
    consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    consoleErrorSpy.mockRestore();
  });

  it('예상 가능한 4xx 응답은 기록하지 않는다', () => {
    captureDriveError({
      error: new Error('Drive request failed: 403'),
      operation: 'drive_save_prepare',
    });

    expect(consoleErrorSpy).not.toHaveBeenCalled();
  });

  it('5xx 응답은 Drive 작업명과 상태 코드로 기록한다', () => {
    const error = Object.assign(new Error('Drive unavailable'), { status: 503 });
    captureDriveError({
      error,
      operation: 'drive_save_prepare',
    });

    expect(consoleErrorSpy).toHaveBeenCalledTimes(1);
    expect(consoleErrorSpy).toHaveBeenCalledWith('[drive-error]', {
      operation: 'drive_save_prepare',
      errorSource: 'google_drive',
      httpStatus: 503,
      message: 'Drive unavailable',
    });
  });

  it('상태 코드를 알 수 없는 실패도 작업명과 함께 기록한다', () => {
    captureDriveError({
      error: new Error('socket hang up'),
      operation: 'drive_thumbnail_load',
      context: { fileId: 'abc' },
    });

    expect(consoleErrorSpy).toHaveBeenCalledWith('[drive-error]', {
      operation: 'drive_thumbnail_load',
      errorSource: 'google_drive',
      httpStatus: undefined,
      message: 'socket hang up',
      fileId: 'abc',
    });
  });
});
