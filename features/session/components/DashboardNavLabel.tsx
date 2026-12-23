import { CircleHelp, Images, LogIn, LogOut, Mail, PenLine } from 'lucide-react';

import type { ReactNode } from 'react';

const mobileItems = {
  '/editor': { icon: PenLine, title: '초대장 만들기' },
  '/gallery': { icon: Images, title: '디자인 둘러보기' },
  '/faq': { icon: CircleHelp, title: '자주 묻는 질문' },
  '/dashboard': { icon: Mail, title: '내 초대장' },
  login: { icon: LogIn, title: '로그인' },
  logout: { icon: LogOut, title: '로그아웃' },
};

export default function DashboardNavLabel({
  item,
  responsive,
  children,
}: {
  item: keyof typeof mobileItems;
  responsive: boolean;
  children: ReactNode;
}) {
  if (!responsive) return children;
  const { icon: Icon, title } = mobileItems[item];
  return (
    <>
      <span className="hidden lg:inline">{children}</span>
      <span className="flex items-center gap-3 lg:hidden">
        <Icon size={18} strokeWidth={1.7} aria-hidden="true" />
        {title}
      </span>
    </>
  );
}
