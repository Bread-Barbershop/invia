/**
 * 국내 전화번호는 하이픈으로 구분하고, 국제번호는 국가번호와 전체 숫자를 표시합니다.
 *
 * @param value 포맷할 전화번호 입력값
 * @returns 하이픈 구분자가 포함된 전화번호 문자열
 *
 * @example
 * formatPhoneNumber('0212345678') // '02-1234-5678'
 * formatPhoneNumber('01012345678') // '010-1234-5678'
 */
export function formatPhoneNumber(value: string) {
  const numbers = normalizePhoneNumber(value);
  if (numbers.startsWith('+') || numbers.startsWith('00')) return numbers;

  if (numbers.startsWith('02')) {
    if (numbers.length <= 2) return numbers;
    if (numbers.length <= 5) {
      return `${numbers.slice(0, 2)}-${numbers.slice(2)}`;
    }
    if (numbers.length <= 9) {
      return `${numbers.slice(0, 2)}-${numbers.slice(2, 5)}-${numbers.slice(5)}`;
    }

    return `${numbers.slice(0, 2)}-${numbers.slice(2, 6)}-${numbers.slice(6)}`;
  }

  if (numbers.length <= 3) return numbers;
  // 대표번호(1544·1600·1800 등)는 4자리-4자리로 표기한다.
  if (numbers.length === 8) {
    return `${numbers.slice(0, 4)}-${numbers.slice(4)}`;
  }
  // 평생번호(0505·0507 등)는 4자리-4자리-4자리로 표기한다.
  if (/^050\d/.test(numbers) && numbers.length === 12) {
    return `${numbers.slice(0, 4)}-${numbers.slice(4, 8)}-${numbers.slice(8)}`;
  }
  if (numbers.length <= 7) {
    return `${numbers.slice(0, 3)}-${numbers.slice(3)}`;
  }
  if (numbers.length <= 10) {
    return `${numbers.slice(0, 3)}-${numbers.slice(3, 6)}-${numbers.slice(6)}`;
  }

  return `${numbers.slice(0, 3)}-${numbers.slice(3, 7)}-${numbers.slice(7)}`;
}

/** 입력 중인 국제번호의 첫 `+`와 모든 숫자를 저장하고, 구분 문자는 제거합니다. */
export function normalizePhoneNumber(value: string) {
  return toPhoneHrefNumber(value);
}

/**
 * `tel:`·`sms:` 링크에 넣을 번호 문자열을 만듭니다.
 * 국제번호(`+82 …`)는 `+`를 남기고, 그 밖에는 숫자만 남깁니다.
 *
 * @example
 * toPhoneHrefNumber('010-1234-5678') // '01012345678'
 * toPhoneHrefNumber('+82 10-1234-5678') // '+821012345678'
 */
export function toPhoneHrefNumber(value: string) {
  const trimmed = value.trim();
  const digits = trimmed.replace(/\D/g, '');
  return trimmed.startsWith('+') ? `+${digits}` : digits;
}

/**
 * 표시 중인 전화번호를 바로 걸 수 있는 `tel:` 링크로 만듭니다.
 * 숫자가 하나도 없으면 링크를 만들 수 없으므로 null을 돌려줍니다.
 */
export function toTelHref(value: string | null | undefined) {
  if (!value) return null;
  const href = toPhoneHrefNumber(value);
  return href.replace(/\D/g, '').length > 0 ? `tel:${href}` : null;
}
