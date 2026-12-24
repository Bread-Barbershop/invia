'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import React from 'react';
import { Fragment } from 'react/jsx-runtime';

import { useConfirm } from '@/shared/hooks/useConfirm';
import { useEditorDirtyStore } from '@/shared/store/useEditorDirtyStore';
import { trackHomeGalleryClick } from '@/shared/utils/analytics';

import { DASHBOARD_SHELL_NAV_MENU } from '../config/dashboardShell.config';

import DashboardNavLabel from './DashboardNavLabel';

const HEADER_NAV_LINK_CLASS =
  'flex items-center border-b border-transparent px-2 py-[6.5px] text-[16px] font-semibold text-text-plain transition-colors hover:border-black hover:text-black';

function NavMenu({
  onNavigate,
  responsive = false,
}: {
  onNavigate?: () => void;
  responsive?: boolean;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const { confirm } = useConfirm();
  const isDirty = useEditorDirtyStore(state => state.isDirty);

  const handleNavMenuClick = async (e: React.MouseEvent, href: string) => {
    // 홈에서 머리글 메뉴로 갤러리에 들어간 경우만 홈→갤러리 이동으로 센다.
    if (pathname === '/' && href === '/gallery') {
      trackHomeGalleryClick('header_nav');
    }

    if (
      href === '/editor' &&
      (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0)
    ) {
      return;
    }

    if (
      href === '/editor' &&
      pathname === '/editor' &&
      window.location.search === ''
    ) {
      e.preventDefault();
      onNavigate?.();
      return;
    }

    if (pathname.startsWith('/editor') && isDirty) {
      e.preventDefault();
      const isConfirm = await confirm({
        message:
          '수정된 내용이 저장되지 않을 수 있습니다.\n정말 나가시겠습니까?',
        variant: 'white',
        yPosition: 'center',
        tone: 'danger',
      });
      if (!isConfirm) {
        e.preventDefault();
        return;
      }
      onNavigate?.();
      router.push(href);
    }
  };
  return (
    <Fragment>
      {DASHBOARD_SHELL_NAV_MENU.map(menu => (
        <Link
          key={`${menu.title}-${menu.href}`}
          href={menu.href}
          aria-current={pathname === menu.href ? 'page' : undefined}
          className={HEADER_NAV_LINK_CLASS}
          onClick={event => handleNavMenuClick(event, menu.href)}
          onNavigate={onNavigate}
        >
          <DashboardNavLabel responsive={responsive} item={menu.href}>
            {menu.title}
          </DashboardNavLabel>
        </Link>
      ))}
    </Fragment>
  );
}
export default NavMenu;
