import { sanitizeTransportationText } from './sanitizeTransportationText';

describe('교통 안내 입력 문자 정리', () => {
  it('문서에서 복사할 때 섞이는 제어 문자와 대체 문자를 걸러 낸다', () => {
    expect(sanitizeTransportationText('따라\uFFFC 십 분쯤')).toBe('따라 십 분쯤');
    expect(sanitizeTransportationText('\u0000지하철\u0007 2호선')).toBe(
      '지하철 2호선'
    );
    expect(sanitizeTransportationText('3번 출구\uFEFF')).toBe('3번 출구');
    expect(sanitizeTransportationText('주차\ufffd 안내')).toBe('주차 안내');
  });

  it('사람이 쓴 이모지와 기호, 줄바꿈은 그대로 둔다', () => {
    expect(sanitizeTransportationText('🚶 성미산로를 따라')).toBe(
      '🚶 성미산로를 따라'
    );
    expect(sanitizeTransportationText('2호선 · 홍대입구역 → 3번 출구')).toBe(
      '2호선 · 홍대입구역 → 3번 출구'
    );
    expect(sanitizeTransportationText('주차 2시간\n무료')).toBe(
      '주차 2시간\n무료'
    );
  });
});
