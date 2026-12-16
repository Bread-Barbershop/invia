import { parseCalendarClock } from '@/components/organisms/calendar/utils/utils';
import { eventShareFallback } from '@/shared/utils/invitationTitle';
import { readShareTitleInputs } from '@/shared/utils/shareUrlDefaults';
import { canvasHasPosterContent } from '@/widgets/mainPoster/utils/posterContent';
import { posterFieldForText } from '@/widgets/mainPoster/utils/posterReviewFields';

import {
  formatExampleDate,
  isPosterExample,
  parseEventDate,
  type PosterLayer,
  visiblePosterText,
} from './posterExampleText';

import type { Canvas, FabricObject, Textbox } from 'fabric';

type Block = { component: string; id?: string; props: Record<string, unknown> };
type Cover = {
  getObjects: () => PosterLayer[];
  backgroundImage?: unknown;
  backgroundColor?: unknown;
};
type Change = {
  field: string;
  label: string;
  before: string;
  after: string;
  layer: PosterLayer;
};
type Notice = { text: string; target?: string; action?: string };
export type SaveReview = {
  changes: Change[];
  manual: string[];
  notices: Notice[];
};

const clean = (value: unknown) =>
  typeof value === 'string' ? value.trim() : '';
const normalize = (value: string) =>
  value.replace(/\s+/g, ' ').trim().toLowerCase();
const pad = (value: number) => String(value).padStart(2, '0');
const clockPattern =
  /(?:(오전|오후|저녁|낮)\s*)?\b(\d{1,2})(?::(\d{2})|시(?:\s*(\d{1,2})분)?|(?=\s*[ap]m\b))(\s*[ap]m\b)?/gi;

function changeClock(match: RegExpMatchArray, clock: string) {
  const [sample, prefix, hour, minutes, , suffix] = match;
  const [h, m] = clock.split(':').map(Number);
  const display = prefix || suffix ? h % 12 || 12 : h;
  const digits =
    hour.startsWith('0') || (!prefix && !suffix && hour.length === 2)
      ? pad(display)
      : String(display);
  if (suffix) {
    const period = h < 12 ? 'am' : 'pm';
    return (
      digits +
      (minutes || m ? ':' + pad(m) : '') +
      suffix.replace(
        /[ap]m/i,
        suffix === suffix.toUpperCase() ? period.toUpperCase() : period
      )
    );
  }
  const period = !prefix
    ? ''
    : h < 12
      ? '오전 '
      : prefix === '낮' && h === 12
        ? '낮 '
        : prefix === '저녁' && h >= 17
          ? '저녁 '
          : '오후 ';
  return (
    period +
    digits +
    (sample.includes('시') ? '시' + (m ? ' ' + m + '분' : '') : ':' + pad(m))
  );
}

// 독립된 일정만 비교한다. 회신 마감일, 운영 시간, 전시 기간과 자유 문장은 추측하지 않는다.
function isSchedule(text: string) {
  return (
    /(?:\d[:./월시]|\d\s+\/|\d\s*[ap]m|\b(?:19|20)\d{2}\b|[a-z]+ \d{1,2}$)/i.test(
      text
    ) &&
    !/[–—~]/.test(text) &&
    (!text.includes('-') || /^\d{4}-\d{2}-\d{2}(?:$|\s+[^-]+$)/.test(text)) &&
    !text.replace(
      /\b(?:january|february|march|april|may|june|july|august|september|october|november|december|sun|mon|tue|wed|thu|fri|sat|sunday|monday|tuesday|wednesday|thursday|friday|saturday)\b|(?:st|nd|rd|th|am|pm)\b|[일월화수목금토]요일|\([일월화수목금토]\)|오전|오후|저녁|낮|[\s0-9년월일시분.,:/·-]/gi,
      ''
    )
  );
}

function hasGreeting(props: Record<string, unknown>) {
  if (!props.messageJson)
    return Boolean(clean(props.messageHtml).replace(/<[^>]*>|&nbsp;|\s/g, ''));
  function hasText(node: unknown): boolean {
    if (!node || typeof node !== 'object') return false;
    const { text, content } = node as { text?: unknown; content?: unknown };
    return !!clean(text) || (Array.isArray(content) && content.some(hasText));
  }
  return hasText(props.messageJson);
}

export function collectSaveReview(
  canvas: Cover,
  blocks: readonly Block[],
  share: { title?: string; urlTitle?: string; titleFormat?: string }
): SaveReview {
  const changes: Change[] = [];
  const notices: Notice[] = [];
  const manual = new Set<string>();
  const layers = canvas.getObjects();
  const texts = visiblePosterText(layers);
  const ofType = (component: string) =>
    blocks.filter(block => block.component === component);
  const schedule = blocks.filter(
    b => b.component === 'calendar' || b.component === 'countdown'
  );
  const places = ofType('place');
  const couples = ofType('coupleIntroduction');
  const dates = new Set<string>();
  const times = new Set<string>();

  for (const { component, props } of schedule) {
    const [date, time] =
      component === 'calendar'
        ? [clean(props.date), clean(props.time)]
        : clean(props.eventDateTime).split('T');
    if (!date || !parseEventDate(date)) continue;
    dates.add(date);
    const clock = parseCalendarClock(time);
    if (clock) times.add(pad(clock.hour) + ':' + pad(clock.minute));
  }

  const single = (values: Set<string>, label: string, group: Block[]) => {
    if (values.size > 1)
      notices.push({
        text:
          '본문에 서로 다른 ' +
          label +
          ' 정보가 있어요. ' +
          [...values].join(' / '),
        target: group[0]?.id,
        action: '본문 확인',
      });
    return values.size === 1 ? [...values][0] : '';
  };
  const field = (group: Block[], key: string, label: string) =>
    single(
      new Set(group.map(b => clean(b.props[key])).filter(Boolean)),
      label,
      group
    );
  const date = parseEventDate(single(dates, '날짜', schedule));
  const clock = single(times, '시간', schedule);
  const groom = field(couples, 'groom', '신랑 이름');
  const bride = field(couples, 'bride', '신부 이름');
  const place = field(places, 'placeName', '장소');
  const detail = field(places, 'placeDetail', '상세 위치');
  const address = field(places, 'placeAddress', '주소');
  const values = {
    groom: ['신랑', groom],
    bride: ['신부', bride],
    couple: ['신랑·신부', groom && bride ? groom + ' · ' + bride : ''],
    place: ['장소', place],
    detail: ['상세 위치', detail],
    address: ['주소', address],
    location: [
      '장소·주소',
      places.length === 1
        ? [address, place, detail].filter(Boolean).join(' ')
        : '',
    ],
    day: ['일자', date ? pad(date.day) : ''],
  };
  const splitDay = texts.some(({ text }) =>
    /^(?:[a-z]+ \d{4}|\d{4} [a-z]+) (?:sun|mon|tue|wed|thu|fri|sat) \d{1,2}:\d{2}$/i.test(
      normalize(clean(text))
    )
  );
  const numberLayers = texts.filter(({ text }) =>
    /^(?:0?[1-9]|[12]\d|3[01])$/.test(clean(text))
  );

  for (const layer of texts) {
    const before = layer.text!;
    const text = normalize(before);
    const role =
      layer.posterReviewField ||
      posterFieldForText(text) ||
      (splitDay && numberLayers.length === 1 && numberLayers[0] === layer
        ? 'day'
        : '');
    if (Object.hasOwn(values, role)) {
      const [label, after] = values[role as keyof typeof values];
      if (!after) manual.add(before);
      else if (normalize(after) !== text)
        changes.push({ field: role, label, before, after, layer });
      continue;
    }

    const example = isPosterExample(text);
    if (
      !isSchedule(text) &&
      !(
        (example || role === 'schedule') &&
        /^(?:opening |오프닝 |our wedding · |first birthday · |winter kitchens · |for |annual business conference )/i.test(
          text
        )
      )
    ) {
      if (example) manual.add(before);
      continue;
    }
    const clocks = [...before.matchAll(clockPattern)];
    const hasDate = !!before.replace(clockPattern, '').replace(/[\s,·]/g, '');
    if (
      clocks.length > 1 ||
      (hasDate && !date) ||
      (clocks.length && (!clock || dates.size > 1))
    ) {
      manual.add(before);
      continue;
    }
    let after = date && hasDate ? formatExampleDate(before, date) : before;
    if (!after) {
      if (example) manual.add(before);
      continue;
    }
    if (clocks.length)
      after = after.replace(clocks[0][0], changeClock(clocks[0], clock));
    if (normalize(after) !== text)
      changes.push({
        field: 'schedule',
        label: clocks.length ? (hasDate ? '일정' : '시간') : '날짜',
        before,
        after,
        layer,
      });
  }

  if (
    !canvasHasPosterContent({
      objectCount: layers.length,
      hasBackgroundImage: !!canvas.backgroundImage,
      backgroundColor: canvas.backgroundColor,
    })
  )
    notices.push({
      text: '이대로 저장하면 하객이 보는 첫 화면이 비어 있어요.',
      target: 'mainPoster',
      action: '표지 고르기',
    });
  const { title, urlTitle } = readShareTitleInputs(share);
  if (!title.trim() && !urlTitle.trim() && !eventShareFallback(share, blocks))
    notices.push({
      text: '공유할 때 기본 제목으로 표시돼요.',
      target: 'shareUrl',
      action: '제목 입력',
    });
  if (!blocks.length)
    notices.push({
      text: '초대장에 본문이 없어요. 일정과 장소를 추가해 보세요.',
    });
  else {
    if (!dates.size)
      notices.push({
        text: '본문에 행사 날짜가 없어요.',
        target: schedule[0]?.id,
        action: '일정 입력',
      });
    if (
      !places.some(b => clean(b.props.placeName) || clean(b.props.placeAddress))
    )
      notices.push({
        text: '본문에 행사 장소가 없어요.',
        target: places[0]?.id,
        action: '장소 입력',
      });
    for (const b of ofType('greeting'))
      if (!hasGreeting(b.props))
        notices.push({
          text: '인사말 내용이 비어 있어요.',
          target: b.id,
          action: '인사말 입력',
        });
  }
  return { changes, manual: [...manual], notices };
}

// 예시 문구 폭에 맞춰진 Textbox에 더 긴 문구를 넣으면 splitByGrapheme 때문에
// 단어·연도 중간에서 쪼개진다. 바뀐 문구를 실제 글꼴·스타일 그대로 측정해
// 명시적 줄바꿈 단위로는 한 줄씩 들어가도록 폭을 넓히되, 정렬 기준 모서리와
// 캔버스 경계는 유지한다. 원래 폭으로 충분하면 건드리지 않는다.
function refitTextbox(object: FabricObject, canvasWidth: number) {
  if (!('splitByGrapheme' in object)) return;
  const box = object as Textbox;
  const scaleX = box.scaleX || 1;
  const originalWidth = box.width;
  if (!(originalWidth > 0) || !(scaleX > 0) || !(canvasWidth > 0)) return;
  const originOffset = (width: number) =>
    box.originX === 'center'
      ? (width * scaleX) / 2
      : box.originX === 'right'
        ? width * scaleX
        : 0;
  const leftEdge = box.left - originOffset(originalWidth);
  const rightEdge = leftEdge + originalWidth * scaleX;

  // 폭을 캔버스만큼 넓혀 자동 줄바꿈을 풀고 명시적 줄마다 측정한다.
  box.set({ width: Math.max(originalWidth, canvasWidth / scaleX) });
  box.initDimensions();
  let needed = 0;
  for (let line = 0; line < box._textLines.length; line++)
    needed = Math.max(needed, box.measureLine(line).width);
  needed = Math.ceil(needed) + 1;

  if (needed <= originalWidth) {
    box.set({ width: originalWidth });
    box.initDimensions();
    return;
  }
  const width = Math.min(needed, canvasWidth / scaleX);
  let newLeftEdge =
    box.textAlign === 'right'
      ? rightEdge - width * scaleX
      : box.textAlign === 'center'
        ? (leftEdge + rightEdge) / 2 - (width * scaleX) / 2
        : leftEdge;
  newLeftEdge = Math.min(
    Math.max(newLeftEdge, 0),
    Math.max(canvasWidth - width * scaleX, 0)
  );
  box.set({ width, left: newLeftEdge + originOffset(width) });
  box.initDimensions();
}

export function applyCoverChanges(canvas: Canvas, changes: Change[]) {
  if (!changes.length) return true;
  const current = new Set(visiblePosterText(canvas.getObjects()));
  if (
    changes.some(
      ({ layer, before }) => !current.has(layer) || layer.text !== before
    )
  )
    return false;
  for (const { layer, after, field } of changes) {
    const object = layer as FabricObject;
    object.set({ text: after, posterReviewField: field });
    refitTextbox(object, canvas.getWidth());
    object.setCoords();
  }
  canvas.requestRenderAll();
  // 한 번의 실행 취소로 선택한 항목을 함께 되돌린다.
  canvas.fire('object:modified', { target: changes[0].layer as FabricObject });
  return true;
}
