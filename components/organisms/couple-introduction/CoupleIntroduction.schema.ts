import type { JSONContent } from '@tiptap/react';

function createEmptyProfileImage(): { id: string; image: (File | string)[] } {
  return { id: '', image: [] };
}

export const coupleIntroductionSchema = {
  type: null,
  fields: {
    groom: {
      default: '',
      required: true,
    },
    bride: {
      default: '',
      required: true,
    },
    groomImage: {
      default: createEmptyProfileImage(),
      required: false,
    },
    brideImage: {
      default: createEmptyProfileImage(),
      required: false,
    },
    title: {
      default: '신랑・신부 소개',
      required: false,
    },
    checkedSubTitle: {
      default: true,
      required: false,
    },
    subTitle: {
      default: 'INTRODUCTION',
      required: false,
    },
    messageJson: {
      default: null as JSONContent | null,
      required: false,
    },
    messageHtml: {
      default: null as string | null,
      required: false,
    },
    showProfileImage: {
      default: true,
      required: false,
    },
    showTitle: {
      default: false,
      required: false,
    },
    showContent: {
      default: false,
      required: false,
    },
    brideFirst: {
      default: false,
      required: false,
    },
  },
} as const;
