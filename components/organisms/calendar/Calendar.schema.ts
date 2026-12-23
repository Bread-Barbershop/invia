
import { calendarTemplate } from '@/shared/data/template/componentTemplate';
import { DAY_MS, getTodayKstDateString } from '@/shared/utils/dateValidation';

import type { JSONContent } from '@tiptap/core';

export const calendarSchema = {
  type: calendarTemplate,
  fields: {
    title: {
      default: '',
      required: true,
    },
    subTitle: {
      default: '',
      required: true,
    },
    date: {
      default: () => getTodayKstDateString(Date.now() + 7 * DAY_MS),
      required: true,
    },
    time: {
      default: '오후 01:00',
      required: true,
    },
    showStringDate: {
      default: true,
      required: true,
    },
    template: {
      default: 'calendarType1',
      required: true,
    },
    showCalendar: {
      default: true,
      required: true,
    },
    showDday: {
      default: true,
      required: true,
    },
    messageJson: {
      default: null as JSONContent | null,
      required: false,
    },
    messageHtml: {
      default: null as string | null,
      required: false,
    },
    isSubTitle: {
      default: true,
      required: false,
    },
  },
} as const;
