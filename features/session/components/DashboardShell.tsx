import { ReactNode, Suspense } from 'react';

import { getAuthSession } from '@/app/api/auth/_lib/getAuthSession';
import { EditorErrorBoundary } from '@/components/molecules/editor-error-boundary/EditorErrorBoundary';
import EditorSaveStatusLazy from '@/features/editor/save-status/EditorSaveStatusLazy';
import homeBackgroundImage from '@/shared/assets/images/home/home-background.png';
import { cn } from '@/shared/utils/cn';

import DashboardNavigation from './DashboardNavigation';
import FooterPolicyLink from './FooterPolicyLink';
import HeaderPrivacyNoticeButton from './HeaderPrivacyNoticeButton';
import HomeButton from './HomeButton';
import { PublicSessionProvider } from './PublicSessionProvider';

// 편집기는 데스크톱 전용이라 DESKTOP_CONTENT_MIN_WIDTH(1340px) 미만에서는 EditorViewportGuard가
// 전체 화면 안내를 띄운다. 그때 뒤에 남아 있던 데스크톱 헤더·푸터는 952px 폭을 밀어내
// 안내 오른쪽 가장자리에 글자 조각이 잘려 보이고, 화면 밖 링크에 포커스가 사라졌다.
// (NEW-20) 안내가 대신 헤더·푸터를 그리므로 이 폭에서는 셸 크롬을 렌더하지 않는다.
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
      className={`relative isolate min-h-dvh grid grid-rows-[auto_1fr_auto] ${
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
            hasResponsiveHeader && 'max-lg:gap-2'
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

        <div className="flex items-center gap-4">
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
          <HeaderPrivacyNoticeButton />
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
          isEditor && EDITOR_DESKTOP_ONLY_CHROME_CLASS
        )}
      >
        <FooterPolicyLink className="text-text-secondary" />

        <div className="text-text-secondary">
          © {new Date().getFullYear()}{' '}
          <span className="font-semibold">Invia</span>. All rights reserved.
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
