# D-Day 카운트다운 표시 규칙

같은 초대장에서 남은 날짜가 화면마다 다르게 보이던 문제(C-1)를 고치면서 정한 규칙입니다.
계산은 `shared/utils/ddayCountdown.ts` 한 곳에서만 하고, 아래 세 곳이 모두 그 값을 씁니다.

| 표시 위치 | 컴포넌트 | 쓰는 함수 |
| --- | --- | --- |
| D-Day 블록(편집기·하객) | `components/organisms/countdown/CountdownPreview.tsx` | `getCountdownTime` → `getCountdownFromTarget` |
| 일정(달력) 블록의 `DAYS/HOUR/MIN/SEC` | `components/organisms/calendar/components/DDayCountdown.tsx` | `getCountdownFromTarget` |
| 일정 블록 문구의 `(D-Day)` 치환 | `components/organisms/calendar/components/DDayCountdown.tsx` | 위와 같은 `days` 값 |

## 상태

| 상태 | 조건 | 화면 |
| --- | --- | --- |
| `unset` | 일시가 비었거나 형식이 잘못됨 | 편집기에서만 입력 안내를 보여 준다 |
| `before` | 지금 < 예식일 00:00 | 카운트다운(DAYS·HOUR·MIN·SEC) |
| `today` | 예식일 00:00 ≤ 지금 < 다음 날 00:00 | 행사 당일 문구 |
| `after` | 다음 날 00:00 ≤ 지금 | 행사 종료 후 문구 |

달력 블록은 표시 템플릿에 따라 기준 시간대가 다릅니다. 카드형(calendarType6~9)은 한국 시간
(`startOfSeoulDay`), 기본 월력(calendarType1~5)은 보는 기기의 시간대(`startOfLocalDay`)로
자정을 셉니다. 어느 쪽이든 하루 계산 함수는 같고, 자정을 정하는 함수만 다릅니다.

## DAYS

- 예식일까지 남은 **달력일 수**입니다. 한국 시간(또는 위 기준 시간대) 자정 경계로 셉니다.
- 예식이 2026-12-17 13:00이고 지금이 2026-12-16 14:30이면 남은 시간은 22시간 30분이지만
  달력일은 **1일**입니다. 예전에는 `floor(남은 초 / 86400)`이라 0일로 표시되어, 같은 블록의
  `(D-Day)일이 남았습니다` 문구(1일)와 어긋났습니다.
- 달력 블록의 `(D-Day)` 치환은 화면에 보이는 `DAYS` 값과 **같은 값**을 씁니다.

## HOUR / MIN / SEC

- 예식 시각까지 남은 **하루 이내 시계 시간**(0~23시)입니다.
  남은 초를 24시간으로 나눈 나머지를 시·분·초로 쪼갭니다.
- 그래서 `DAYS 1 / HOUR 20 / MIN 14`는 "달력으로 하루 남았고, 예식 시각까지 20시간 14분"으로 읽습니다.
- 1초 갱신 주기는 바꾸지 않았습니다(`DDayCountdown`은 1초, 문구만 있는 경우 자정에 한 번).

## 시각 없이 날짜만 입력한 경우

- 날짜만 있으면 그날 00:00으로 읽되 `timeKnown: false`로 표시하고, **시각을 지어내지 않습니다.**
- 편집기: 날짜를 넣고 시각을 비우면 "시간을 입력하지 않으면 하객 화면에는 남은 일수(D-day)만
  표시됩니다" 안내가 필드 아래에 뜹니다.
- 하객 화면: 남은 일수(DAYS)만 보여 줍니다. 예전에는 아무것도 보이지 않았습니다.

## 접근성(화면 낭독기)

- 1초마다 바뀌는 숫자는 `aria-live`로 알리지 않습니다(매초 읽으면 소음).
- 화면에 보이는 숫자 그리드는 `aria-hidden`으로 두고, 같은 값을 문장 하나로 읽어 줍니다
  (예: "디데이 남은 시간: 1일 22시간 30분").
- 달력은 날짜 숫자를 낱개로 읽지 않고 그리드에 `2026년 12월, 날짜 1~31` 형태의 이름을 붙입니다
  (`getMonthGridLabel`). 카드형 달력은 표·목록의 칸 의미를 살리기 위해 칸을 남기고 이름만 붙입니다.

## 검증

- `components/organisms/countdown/countdownTime.test.ts` — 경계값(예식 13:00·현재 14:30, 자정 직전).
- `components/organisms/calendar/components/DDayCountdown.test.tsx` — DAYS와 문구가 같은 값인지.
- `components/organisms/calendar/calendarAccessibility.test.tsx` — 1~말일 이름 회귀 테스트.
