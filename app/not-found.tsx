import { ArrowUpRight, Home, LayoutGrid, PenLine, Search } from 'lucide-react';
import Link from 'next/link';

import DashboardNavigation from '@/features/session/components/DashboardNavigation';
import HeaderPrivacyNoticeButton from '@/features/session/components/HeaderPrivacyNoticeButton';
import { PublicSessionProvider } from '@/features/session/components/PublicSessionProvider';
import homeBackgroundImage from '@/shared/assets/images/home/home-background.png';
import InviaLogo from '@/shared/assets/logo/invia-logo.svg';

const QUICK_LINKS = [
  {
    href: '/gallery',
    label: '초대장 갤러리 둘러보기',
    description: '디자인을 미리 보고 마음에 드는 초대장을 골라보세요.',
    icon: LayoutGrid,
  },
  {
    href: '/editor',
    label: '데스크톱에서 초대장 만들기',
    description: '가로 1,340px 이상인 브라우저에서 제작할 수 있어요.',
    icon: PenLine,
  },
  {
    href: '/faq',
    label: 'FAQ 살펴보기',
    description: '자주 묻는 질문에서 답변을 찾아보세요.',
    icon: Search,
  },
  {
    href: '/',
    label: '홈으로 돌아가기',
    description: 'Invia 메인 페이지로 이동합니다.',
    icon: Home,
  },
] as const;

function NotFound() {
  return (
    <div className="relative isolate grid min-h-dvh grid-rows-[auto_1fr_auto] overflow-hidden text-[#171717]">
      <div
        aria-hidden="true"
        className="fixed inset-0 -z-10 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: `url(${homeBackgroundImage.src})` }}
      />

      <header className="relative z-30 flex h-14 items-center justify-between bg-transparent px-4 sm:px-10">
        <div className="flex h-full items-center gap-8 max-lg:w-full max-lg:gap-2">
          <Link
            href="/"
            aria-label="Invia 홈으로 이동"
            className="flex h-full max-h-full cursor-pointer items-center px-6 max-lg:mr-auto max-lg:px-0"
          >
            <InviaLogo
              className="block h-[23px] w-[92px] shrink-0"
              aria-label="Invia"
              role="img"
            />
          </Link>

          <div className="h-full lg:hidden">
            <HeaderPrivacyNoticeButton />
          </div>
          <PublicSessionProvider>
            <DashboardNavigation responsive />
          </PublicSessionProvider>
        </div>

        <div className="hidden h-full lg:block">
          <HeaderPrivacyNoticeButton />
        </div>
      </header>

      <main className="relative mx-auto grid w-full max-w-7xl items-center gap-12 px-5 py-14 sm:px-8 lg:grid-cols-[minmax(0,1fr)_minmax(360px,0.72fr)] lg:gap-20 lg:px-12 lg:py-20">
        <section>
          <p className="text-xs font-bold tracking-[0.24em] text-black/45">
            PAGE NOT FOUND
          </p>
          <h1 className="mt-6 max-w-3xl text-[clamp(4rem,9vw,8.8rem)] font-semibold leading-[0.88]">
            Lost,
            <br />
            not gone.
          </h1>
          <p className="mt-8 max-w-lg text-base leading-7 text-black/60 sm:text-lg sm:leading-8">
            요청하신 페이지를 찾을 수 없습니다.{' '}
            <br />
            주소가 변경되었거나 삭제된 페이지일 수 있습니다.
          </p>
        </section>

        <section className="border-t border-black lg:border-t-0">
          <div className="flex items-end justify-between border-b border-black/15 py-6">
            <span className="text-xs font-bold tracking-[0.2em] text-black/40">
              STATUS CODE
            </span>
            <span className="text-[clamp(5.5rem,18vw,11rem)] font-semibold leading-[0.72]">
              404
            </span>
          </div>

          <div>
            {QUICK_LINKS.map(({ href, label, description, icon: Icon }) => (
              <Link
                key={href}
                href={href}
                aria-label={label}
                className="group flex cursor-pointer items-center gap-4 border-b border-black/15 py-5 transition-colors hover:border-black"
              >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-black/15 transition-colors group-hover:bg-black group-hover:text-white">
                  <Icon className="h-4 w-4" />
                </span>
                <span className="flex-1">
                  <span className="block text-base font-semibold tracking-[-0.02em]">
                    {label}
                  </span>
                  <span className="mt-1 block text-[15px] leading-6 text-black/50">
                    {description}
                  </span>
                </span>
                <ArrowUpRight className="h-5 w-5 text-black/40 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-black" />
              </Link>
            ))}
          </div>
        </section>
      </main>

      <footer className="relative flex h-10 items-center justify-between bg-transparent px-10">
        <Link href="/policy" className="text-text-secondary">
          개인정보 처리방침
        </Link>

        <div className="text-text-secondary">
          {/* 노드 경계에서 공백이 사라져 "© 2026Invia" 로 읽히지 않도록
              화면용 문구는 숨기고 완전한 문장을 따로 준다. */}
          <span aria-hidden="true">
            © {new Date().getFullYear()}{' '}
            <span className="font-semibold">Invia</span>. All rights reserved.
          </span>
          <span className="sr-only">
            {`© ${new Date().getFullYear()} Invia. All rights reserved.`}
          </span>
        </div>
      </footer>
    </div>
  );
}

export default NotFound;
