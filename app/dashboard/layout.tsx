import { ReactNode } from 'react';

import DashboardShell from '@/features/session/components/DashboardShell';

import type { Metadata } from 'next';

export const metadata: Metadata = {
  robots: {
    index: false,
    follow: false,
    nocache: true,
  },
};

export default function DashboardLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  // 1340px 미만(모바일·태블릿)에서도 가로 스크롤 없이 쓸 수 있도록
  // 대시보드 셸에는 최소 폭을 걸지 않는다. 데스크톱 캐러셀은 CarouselWrapper가
  // min-[1340px] 이상에서만 그리고, 그 아래는 모바일 목록 뷰를 그린다.
  return <DashboardShell>{children}</DashboardShell>;
}
