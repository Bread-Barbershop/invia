export const TEMPLATE_CATEGORIES = {
  all: '전체',
  wedding: '결혼식',
  birthday: '생일',
  seminar: '세미나',
  firstBirthday: '돌잔치',
  bridalShower: '브라이덜샤워',
  homeParty: '홈파티',
  yearEnd: '송년·신년',
  exhibition: '전시·팝업',
} as const;

export type TemplateCategory = keyof typeof TEMPLATE_CATEGORIES;

export interface TemplateItem {
  id: string;
  name: string;
  category: TemplateCategory;
  version: number;
  thumbnailUrl: string;
  jsonUrl: string;
}

export interface TemplateManifest {
  templates: TemplateItem[];
}
