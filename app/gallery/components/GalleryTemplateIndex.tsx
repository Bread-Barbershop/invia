import Link from 'next/link';

import {
  SHOWCASE_CATEGORY_LABELS,
  SHOWCASE_INVITATIONS,
} from '@/shared/data/showcaseInvitations';

import { GALLERY_CATEGORIES, type GalleryCategoryValue } from './galleryCategories';

const CATEGORY_ORDER: GalleryCategoryValue[] = GALLERY_CATEGORIES.flatMap(
  ({ value }) => (value === 'all' ? [] : [value])
);

/**
 * 갤러리 카드 아래에 붙는 템플릿 이름 목록.
 *
 * 카드 그리드는 마우스를 올려야 이름과 이동 버튼이 나오는 클라이언트 UI라,
 * 검색로봇과 화면 낭독기에는 디자인 이름과 `/showcase/*` 주소가 보이지 않았다.
 * 이 목록을 서버에서 그려 초기 HTML에 템플릿 이름·설명·상세 링크를 남긴다.
 */
export default function GalleryTemplateIndex({
  category,
}: {
  category?: GalleryCategoryValue;
}) {
  const categories = category ? [category] : CATEGORY_ORDER;
  const groups = categories.map(type => ({
    type,
    label: SHOWCASE_CATEGORY_LABELS[type],
    designs: SHOWCASE_INVITATIONS.filter(design => design.type === type),
  }));

  return (
    <section
      aria-labelledby="gallery-template-index-title"
      className="mt-12 max-w-[1836px] rounded-2xl bg-white/72 p-5 shadow-edit backdrop-blur-sm md:mt-16 md:p-8"
    >
      <h2
        id="gallery-template-index-title"
        className="text-lg font-bold text-text-primary md:text-2xl"
      >
        템플릿 이름으로 보기
      </h2>
      <p className="mt-1 break-keep text-sm text-text-secondary md:text-base">
        디자인 이름을 누르면 초대장 전체를 크게 보고, 같은 디자인으로 바로 만들 수
        있어요.
      </p>

      <div className="mt-6 grid gap-x-8 gap-y-7 md:grid-cols-2 xl:grid-cols-3">
        {groups.map(({ type, label, designs }) => (
          <section key={type} aria-labelledby={`gallery-template-index-${type}`}>
            <h3
              id={`gallery-template-index-${type}`}
              className="flex items-baseline gap-2 text-sm font-semibold text-[#494949] md:text-base"
            >
              {label}
              <span className="text-xs font-[550] tabular-nums text-text-secondary md:text-sm">
                {designs.length}
              </span>
            </h3>
            <ul className="mt-2 space-y-1.5">
              {designs.map(design => (
                <li key={design.id} className="break-keep">
                  <Link
                    href={`/showcase/${design.id}`}
                    className="rounded text-sm font-[550] text-text-primary underline-offset-4 transition-colors hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1e5ca9] md:text-[15px]"
                  >
                    {design.name}
                  </Link>
                  <span className="ml-1.5 text-xs text-text-secondary md:text-sm">
                    {design.description}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </section>
  );
}
