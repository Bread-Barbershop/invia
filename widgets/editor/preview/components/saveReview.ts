import { Textbox } from 'fabric';

import { hasGuestBlockContent } from '@/app/guest/[id]/components/hasGuestBlockContent';
import { hasPlaceCoordinates } from '@/components/organisms/place/placeCoordinates';
import { getBlockDisplayName } from '@/shared/utils/blockManagement';
import {
  getCountdownEventDateTime,
  parseCalendarClock,
} from '@/shared/utils/eventDateTime';
import { eventShareFallback } from '@/shared/utils/invitationTitle';
import { isJsonRecord } from '@/shared/utils/json';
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

import type { Canvas, FabricObject } from 'fabric';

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
  hiddenBlocks: { label: string; target: string; action: string }[];
};

const editAction: Record<string, string> = {
  gallery: '사진 추가하기',
  video: '영상 추가하기',
  faq: '답변 입력하기',
  rsvp: '응답 링크 입력하기',
  myFamilyWedding: '이름 입력하기',
  transportation: '교통편 입력하기',
  afterParty: '안내 입력하기',
  checklist: '항목 추가하기',
  eventGuide: '안내 입력하기',
  interview: '인터뷰 작성하기',
};

function collectHiddenBlocks(
  blocks: readonly Block[]
): SaveReview['hiddenBlocks'] {
  const seen = new Map<string, number>();
  const hidden: SaveReview['hiddenBlocks'] = [];
  for (const block of blocks) {
    const { component, id } = block;
    const position = (seen.get(component) ?? 0) + 1;
    seen.set(component, position);
    if (!id || hasGuestBlockContent(block)) continue;

    const name = getBlockDisplayName(component);
    hidden.push({
      label: position === 1 ? name : name + ' ' + position,
      target: id,
      action: editAction[component] ?? '내용 입력하기',
    });
  }
  return hidden;
}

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
  const scheduleLabels: string[] = [];

  for (const { component, id, props } of schedule) {
    const draft = props.eventDateTimeDraft;
    if (
      component === 'countdown' &&
      isJsonRecord(draft) &&
      (draft.period || draft.hour || draft.minute) &&
      !(draft.period && draft.hour && draft.minute)
    ) {
      notices.push({
        text: 'D-Day 시간 입력이 끝나지 않았어요. 시간을 모두 선택하거나 비워 주세요.',
        target: id,
        action: 'D-Day 확인',
      });
    }
    const [date, time] =
      component === 'calendar'
        ? [clean(props.date), clean(props.time)]
        : getCountdownEventDateTime(props).split('T');
    if (!date || !parseEventDate(date)) continue;
    dates.add(date);
    const clock = parseCalendarClock(time);
    const clockText = clock ? pad(clock.hour) + ':' + pad(clock.minute) : '';
    if (clockText) times.add(clockText);
    const label = component === 'calendar' ? '달력' : 'D-Day';
    scheduleLabels.push([label, date, clockText].filter(Boolean).join(' '));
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
  const countdown = schedule.find(block => block.component === 'countdown');
  const calendar = schedule.find(block => block.component === 'calendar');
  const mismatch = dates.size > 1 || times.size > 1;
  const comparePair = Boolean(
    calendar && countdown && schedule.length === 2 && mismatch
  );
  if (comparePair) {
    notices.push({
      text: '달력과 D-Day의 일정이 달라요. ' + scheduleLabels.join(' / '),
      target: countdown?.id,
      action: 'D-Day 확인',
    });
  }
  const date = parseEventDate(
    comparePair ? '' : single(dates, '날짜', schedule)
  );
  const clock = comparePair ? '' : single(times, '시간', schedule);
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
    if (!places.length)
      notices.push({
        text: '본문에 행사 장소가 없어요.',
      });
    for (const placeBlock of places) {
      const hasAddress = Boolean(clean(placeBlock.props.placeAddress));
      const hasCoordinates = hasPlaceCoordinates(
        placeBlock.props.lng,
        placeBlock.props.lat
      );
      const mapEnabled = placeBlock.props.openMap === true;

      if (mapEnabled && !hasCoordinates) {
        notices.push({
          text: hasAddress
            ? '지도에 표시할 위치가 정해지지 않았어요. 주소를 검색해 위치를 선택해 주세요.'
            : '행사장 주소가 없어요. 주소를 입력하고 검색해 위치를 선택해 주세요.',
          target: placeBlock.id,
          action: '장소 편집',
        });
      } else if (!hasAddress) {
        notices.push({
          text: '행사장 주소가 입력되지 않았어요. 장소 페이지에서 주소를 추가해 주세요.',
          target: placeBlock.id,
          action: '주소 입력',
        });
      }
    }
    for (const b of ofType('greeting'))
      if (!hasGreeting(b.props))
        notices.push({
          text: '인사말 내용이 비어 있어요.',
          target: b.id,
          action: '인사말 입력',
        });
  }
  return {
    changes,
    manual: [...manual],
    notices,
    hiddenBlocks: collectHiddenBlocks(blocks),
  };
}

// 예시 문구 폭에 맞춰진 Textbox에 더 긴 문구를 넣으면 splitByGrapheme 때문에
// 단어·연도 중간에서 쪼개진다. 바뀐 문구를 실제 글꼴·스타일 그대로 측정해
// 명시적 줄바꿈 단위로는 한 줄씩 들어가도록 폭을 넓히되, 정렬 기준 모서리와
// 캔버스 경계는 유지한다. 원래 폭으로 충분하면 건드리지 않는다.
function extendTrailingStyles(box: Textbox, before: string, after: string) {
  const source = box.styles;
  const styles: Textbox['styles'] = Object.fromEntries(
    Object.entries(source).map(([line, row]) => [
      line,
      Object.fromEntries(
        Object.entries(row).map(([index, style]) => [index, { ...style }])
      ),
    ])
  );
  const oldLines = before.split('\n');
  const newLines = after.split('\n');
  for (
    let line = 0;
    line < Math.max(oldLines.length, newLines.length);
    line++
  ) {
    const row = styles[line] ?? {};
    const oldLength = oldLines[line]?.length ?? 0;
    const newLength = newLines[line]?.length ?? 0;
    const trailingStyle = row[oldLength - 1];
    for (const index of Object.keys(row))
      if (Number(index) >= newLength) delete row[index];
    if (trailingStyle && newLength > oldLength)
      for (let index = oldLength; index < newLength; index++)
        row[index] = { ...trailingStyle };
    if (Object.keys(row).length) styles[line] = row;
    else delete styles[line];
  }
  box.styles = styles;
}

function refitTextbox(box: Textbox, canvasWidth: number, canvasHeight: number) {
  const scaleX = box.scaleX || 1;
  const originalWidth = box.width;
  if (!(originalWidth > 0) || !(scaleX > 0) || !(canvasWidth > 0)) return;
  const anchorX =
    box.textAlign === 'right'
      ? 'right'
      : box.textAlign === 'center'
        ? 'center'
        : 'left';
  const anchorY =
    box.originY === 'bottom'
      ? 'bottom'
      : box.originY === 'center'
        ? 'center'
        : 'top';
  const anchor = box.getPointByOrigin(anchorX, anchorY);
  const targetLineCount = box.text.split('\n').length;
  box.set({ width: originalWidth });
  box.initDimensions();
  if (box._textLines.length === targetLineCount) return;

  // 실제 Fabric 줄바꿈 결과를 기준으로, 명시적 줄만 남는 최소 폭을 찾는다.
  const maxWidth = canvasWidth / scaleX;
  box.set({ width: Math.max(originalWidth, maxWidth) });
  box.initDimensions();
  if (box._textLines.length !== targetLineCount) {
    box.set({ width: originalWidth });
    box.initDimensions();
    return;
  }
  let width = Math.max(originalWidth, maxWidth);
  let low = originalWidth;
  let high = width;
  for (let attempt = 0; attempt < 12; attempt++) {
    const middle = (low + high) / 2;
    box.set({ width: middle });
    box.initDimensions();
    if (box._textLines.length === targetLineCount) high = middle;
    else low = middle;
  }
  width = Math.min(maxWidth, Math.ceil(high * 2) / 2);
  if (width <= originalWidth) {
    box.set({ width: originalWidth });
    box.initDimensions();
    return;
  }
  box.set({ width });
  box.initDimensions();
  box.setPositionByOrigin(anchor, anchorX, anchorY);
  box.setCoords();

  // Keep a rotated or scaled date layer on the canvas when there is room.
  const bounds = box.getBoundingRect();
  const minX = bounds.left;
  const maxX = bounds.left + bounds.width;
  const minY = bounds.top;
  const maxY = bounds.top + bounds.height;
  const shiftX =
    maxX - minX > canvasWidth
      ? 0
      : minX < 0
        ? -minX
        : maxX > canvasWidth
          ? canvasWidth - maxX
          : 0;
  const shiftY =
    maxY - minY > canvasHeight
      ? 0
      : minY < 0
        ? -minY
        : maxY > canvasHeight
          ? canvasHeight - maxY
          : 0;
  if (shiftX || shiftY)
    box.set({ left: box.left + shiftX, top: box.top + shiftY });
  box.setCoords();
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
    const before = layer.text!;
    object.set({ text: after, posterReviewField: field });
    if (
      (field === 'schedule' || field === 'day') &&
      object instanceof Textbox
    ) {
      extendTrailingStyles(object, before, after);
      refitTextbox(object, canvas.getWidth(), canvas.getHeight());
    }
    object.setCoords();
  }
  canvas.requestRenderAll();
  // 한 번의 실행 취소로 선택한 항목을 함께 되돌린다.
  canvas.fire('object:modified', { target: changes[0].layer as FabricObject });
  return true;
}
