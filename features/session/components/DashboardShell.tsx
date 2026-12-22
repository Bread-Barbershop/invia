import { ReactNode, Suspense } from 'react';

import { getAuthSession } from '@/app/api/auth/_lib/getAuthSession';
import { EditorErrorBoundary } from '@/components/molecules/editor-error-boundary/EditorErrorBoundary';
import EditorSaveStatusLazy from '@/features/editor/save-status/EditorSaveStatusLazy';
import homeBackgroundImage from '@/shared/assets/images/home/home-background.png';
import { cn } from '@/shared/utils/cn';

import DashboardNavigation from './DashboardNavigation';
import styles from './DashboardNavigation.module.css';
import FooterPolicyLink from './FooterPolicyLink';
import HeaderPrivacyNoticeButton from './HeaderPrivacyNoticeButton';
import HomeButton from './HomeButton';
import { PublicSessionProvider } from './PublicSessionProvider';

// 작은 화면은 편집기 안에 전용 상단 버튼과 하단 메뉴를 표시한다.
const EDITOR_DESKTOP_ONLY_CHROME_CLASS = 'max-[1340px]:hidden';

export default async function DashboardShell({
  children,
  variant = 'default',
  minimumWidth,
  publicPage = false,
}: Readonly<{
  children: ReactNode | ((initialIsLoggedIn?: boolean) => ReactNode);
  variant?: 'default' | 'editor';
  minimumWidth?: number;
  publicPage?: boolean;
}>) {
  const session = publicPage ? null : await getAuthSession();
  const isEditor = variant === 'editor';
  const hasResponsiveHeader = !isEditor && !minimumWidth;

  const shell = (
    <div
      className={`relative isolate min-h-dvh ${hasResponsiveHeader ? styles.shell : ''} grid grid-rows-[auto_1fr_auto] ${
        minimumWidth ? 'overflow-x-auto' : 'overflow-x-hidden'
      } ${isEditor ? 'bg-[#E7E9EB]' : 'bg-transparent'}`}
      style={{
        ...(minimumWidth ? { minWidth: `${minimumWidth}px` } : {}),
      }}
    >
      {!isEditor && (
        <div
          aria-hidden="true"
          className="fixed inset-0 -z-10 bg-cover bg-center bg-no-repeat"
          style={{ backgroundImage: `url(${homeBackgroundImage.src})` }}
        />
      )}

      <header
        className={cn(
          'relative z-30 h-14 bg-transparent flex items-center justify-between px-10',
          isEditor && EDITOR_DESKTOP_ONLY_CHROME_CLASS,
          hasResponsiveHeader && 'max-lg:px-4'
        )}
      >
        <div
          className={cn(
            'flex h-full items-center gap-8',
            hasResponsiveHeader && 'max-lg:contents'
          )}
        >
          <HomeButton
            className={hasResponsiveHeader ? 'max-lg:px-0' : undefined}
          />

          <DashboardNavigation
            initialIsLoggedIn={session?.isLoggedIn}
            responsive={hasResponsiveHeader}
          />
        </div>

        <div
          className={cn(
            'flex items-center gap-4',
            hasResponsiveHeader && 'max-lg:ml-auto max-lg:mr-1 max-lg:h-11'
          )}
        >
          {isEditor && (
            <EditorErrorBoundary
              label="헤더 저장 상태"
              title="저장 상태를 불러오지 못했어요."
              fallback={null}
            >
              <Suspense fallback={null}>
                <EditorSaveStatusLazy />
              </Suspense>
            </EditorErrorBoundary>
          )}
          <HeaderPrivacyNoticeButton compact={hasResponsiveHeader} />
        </div>
      </header>

      <main className="relative max-w-480 w-full mx-auto min-h-0 flex flex-col justify-end">
        {typeof children === 'function'
          ? children(session?.isLoggedIn)
          : children}
      </main>

      <footer
        className={cn(
          'h-10 bg-transparent flex items-center justify-between px-10',
          hasResponsiveHeader &&
            'max-lg:h-auto max-lg:min-h-12 max-lg:flex-wrap max-lg:gap-x-3 max-lg:px-5 max-lg:pb-[env(safe-area-inset-bottom)] max-lg:text-xs',
          isEditor && EDITOR_DESKTOP_ONLY_CHROME_CLASS
        )}
      >
        <FooterPolicyLink
          className={cn(
            'text-text-secondary',
            hasResponsiveHeader &&
              'max-lg:flex max-lg:min-h-11 max-lg:items-center'
          )}
        />

        <div className="text-text-secondary">
          © {new Date().getFullYear()}{' '}
          <span className="font-semibold">Invia</span>
          <span className={hasResponsiveHeader ? 'max-lg:hidden' : undefined}>
            . All rights reserved.
          </span>
        </div>
      </footer>
    </div>
  );

  return publicPage ? (
    <PublicSessionProvider>{shell}</PublicSessionProvider>
  ) : (
    shell
  );
}
