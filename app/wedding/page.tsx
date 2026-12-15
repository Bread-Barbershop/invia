import Image from 'next/image';
import Link from 'next/link';

import DashboardShell from '@/features/session/components/DashboardShell';
import { DESKTOP_CONTENT_MIN_WIDTH } from '@/shared/config/layout';
import { buildPageMetadata } from '@/shared/config/pageMetadata';
import { SERVICE_NAME } from '@/shared/config/seo';
import { getInvitationTemplates } from '@/shared/data/invitationTemplates/catalog';

const title = '무료 모바일 청첩장 만들기';
const sampleIds = ['showcase-0', 'showcase-4', 'showcase-58'];
const samples = getInvitationTemplates('wedding').filter(template =>
  sampleIds.includes(template.id)
);

export const metadata = buildPageMetadata({
  title,
  socialTitle: `${title} | ${SERVICE_NAME}`,
  description:
    '인비아에서 모바일 청첩장을 만들고 링크와 QR로 무료 공유하세요. 초대장과 사진은 내 Google Drive에 저장되며, 하객은 로그인 없이 열어볼 수 있어요.',
  path: '/wedding',
});

export default function WeddingPage() {
  return (
    <DashboardShell publicPage>
      <div className="mx-auto w-full max-w-6xl space-y-12 px-4 pt-8 pb-16 text-text-plain sm:px-8 sm:pt-12 sm:pb-24 lg:space-y-16">
        <section
          aria-labelledby="wedding-title"
          className="rounded-3xl border border-white/70 bg-white/85 p-6 shadow-edit sm:p-10 lg:p-12"
        >
          <h1
            id="wedding-title"
            className="text-3xl font-black leading-tight tracking-tight break-keep sm:text-5xl"
          >
            {title}
          </h1>
          <p className="mt-4 max-w-xl text-base leading-relaxed break-keep sm:text-lg">
            인비아에서 결혼식 디자인을 골라 두 사람의 사진과 예식 정보를 담아
            보세요. 제작, 저장, 공개, 공유까지 모두 무료예요.
          </p>
          <p className="mt-3 max-w-xl text-base leading-relaxed break-keep text-[#595959]">
            <strong className="font-semibold text-text-plain">
              초대장과 사진은 내 Google Drive에 저장돼요.
            </strong>{' '}
            인비아는 초대장 본문이나 개인 연락처를 별도 DB에 영구 저장하지
            않아요.{' '}
            <Link
              href="/policy"
              className="whitespace-nowrap underline underline-offset-4"
            >
              개인정보 처리방침
            </Link>
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Link
              href="#wedding-templates"
              className="inline-flex min-h-11 items-center rounded-full bg-bg-plain px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#202020] focus-visible:outline-2 focus-visible:outline-offset-2"
            >
              청첩장 샘플 보기
            </Link>
            <Link
              href="/editor"
              className="hidden min-h-11 items-center rounded-full border border-black/20 px-5 py-2.5 text-sm font-semibold hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 min-[1340px]:inline-flex"
            >
              무료로 만들기
            </Link>
          </div>
          <p className="mt-3 text-sm leading-relaxed break-keep text-[#595959]">
            제작은 PC에서 Google 계정으로 로그인한 뒤 할 수 있어요. 브라우저 창
            너비가 {DESKTOP_CONTENT_MIN_WIDTH}px 이상이어야 해요.
          </p>
        </section>

        <section
          id="wedding-templates"
          aria-labelledby="wedding-templates-title"
          className="scroll-mt-6"
        >
          <div className="mb-4 flex flex-wrap items-center justify-between gap-x-5">
            <h2 id="wedding-templates-title" className="text-2xl font-bold">
              모바일 청첩장 샘플
            </h2>
            <Link
              href="/gallery?category=wedding"
              className="inline-flex min-h-11 items-center text-sm font-semibold underline underline-offset-4"
            >
              웨딩 디자인 모두 보기
            </Link>
          </div>
          <ul className="grid gap-5 min-[480px]:grid-cols-2 md:grid-cols-3">
            {samples.map((template, index) => (
              <li key={template.id}>
                <Link
                  href={`/showcase/${template.id}`}
                  className="block overflow-hidden rounded-2xl bg-white/90 shadow-edit hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2"
                >
                  <Image
                    src={template.posterImage}
                    alt=""
                    width={template.poster.width}
                    height={template.poster.height}
                    loading={index === 0 ? 'eager' : 'lazy'}
                    sizes="(min-width: 1152px) 350px, (min-width: 768px) 31vw, (min-width: 480px) 47vw, 100vw"
                    className="aspect-[4/5] w-full bg-white/70 object-cover object-top"
                  />
                  <div className="p-4 sm:p-5">
                    <h3 className="font-bold">{template.name}</h3>
                    <p className="mt-1 text-sm leading-relaxed break-keep text-[#595959]">
                      {template.description}
                    </p>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section
          aria-labelledby="wedding-sharing-title"
          className="rounded-3xl border border-white/70 bg-white/80 p-6 shadow-edit sm:p-9"
        >
          <h2
            id="wedding-sharing-title"
            className="text-2xl font-bold break-keep"
          >
            청첩장에 담고, 원하는 하객에게 공유해요
          </h2>
          <dl className="mt-5 grid gap-5 sm:grid-cols-3 sm:gap-8">
            <div>
              <dt className="font-bold">사진과 예식장 안내</dt>
              <dd className="mt-1 text-sm leading-relaxed break-keep">
                인사말, 웨딩 사진, 예식 일정과 오시는 길을 넣어 꾸며 보세요.
              </dd>
            </div>
            <div>
              <dt className="font-bold">링크·QR 공유</dt>
              <dd className="mt-1 text-sm leading-relaxed break-keep">
                공개한 청첩장은 하객이 로그인 없이 휴대폰에서 열 수 있어요.
                공유한 뒤 내용을 고쳐도 같은 링크에 반영돼요.
              </dd>
            </div>
            <div>
              <dt className="font-bold">하객별 전용 링크</dt>
              <dd className="mt-1 text-sm leading-relaxed break-keep">
                가족이나 직장 동료 등 하객 그룹마다 내용과 공개 여부를 설정할 수
                있어요.
              </dd>
            </div>
          </dl>
          <Link
            href="/faq"
            className="mt-4 inline-flex min-h-11 items-center text-sm font-semibold underline underline-offset-4"
          >
            제작·저장·공유 자주 묻는 질문
          </Link>
        </section>
      </div>
    </DashboardShell>
  );
}
