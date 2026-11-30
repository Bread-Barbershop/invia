import {
  formatPhoneNumber,
  normalizePhoneNumber,
  toPhoneHrefNumber,
  toTelHref,
} from './phoneNumber';

describe('전화번호 입력부터 전화 연결까지', () => {
  it.each([
    ['+82 10-1234-5678', '+821012345678', '+821012345678'],
    ['+44 (20) 7946 0958', '+442079460958', '+442079460958'],
    ['00 44 20 7946 0958', '00442079460958', '00442079460958'],
    ['010-1234-5678', '01012345678', '010-1234-5678'],
    ['0507-1341-8605', '050713418605', '0507-1341-8605'],
  ])('%s의 모든 자릿수를 저장하고 같은 번호로 연결한다', (input, stored, label) => {
    expect(normalizePhoneNumber(input)).toBe(stored);
    expect(formatPhoneNumber(stored)).toBe(label);
    expect(toTelHref(stored)).toBe(`tel:${stored}`);
  });

  it('첫 글자 +는 입력란에 남고 전화 링크는 숫자를 입력한 뒤에 생긴다', () => {
    expect(formatPhoneNumber(normalizePhoneNumber('+'))).toBe('+');
    expect(toTelHref('+')).toBeNull();
  });
});

describe('formatPhoneNumber', () => {
  it.each([
    ['0212345678', '02-1234-5678'],
    ['021234567', '02-123-4567'],
    ['01012345678', '010-1234-5678'],
    ['0311234567', '031-123-4567'],
    ['15446867', '1544-6867'],
    ['16001234', '1600-1234'],
    ['050713418605', '0507-1341-8605'],
    ['050512345678', '0505-1234-5678'],
  ])('%s는 %s로 표시한다', (input, expected) => {
    expect(formatPhoneNumber(input)).toBe(expected);
  });

  it('숫자가 아닌 문자는 무시한다', () => {
    expect(formatPhoneNumber('TEL. 02-1234-5678')).toBe('02-1234-5678');
  });
});

describe('toTelHref', () => {
  it.each([
    ['010-1234-5678', 'tel:01012345678'],
    ['02 1234 5678', 'tel:0212345678'],
    ['+82 10-1234-5678', 'tel:+821012345678'],
  ])('%s는 %s로 바꾼다', (input, expected) => {
    expect(toTelHref(input)).toBe(expected);
  });

  it('숫자가 없으면 링크를 만들지 않는다', () => {
    expect(toTelHref('')).toBeNull();
    expect(toTelHref('   ')).toBeNull();
    expect(toTelHref(undefined)).toBeNull();
  });
});

describe('toPhoneHrefNumber', () => {
  it('국제번호의 +를 살린다', () => {
    expect(toPhoneHrefNumber('+82 10-1234-5678')).toBe('+821012345678');
    expect(toPhoneHrefNumber('010-1234-5678')).toBe('01012345678');
  });
});
