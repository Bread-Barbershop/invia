import { redirect } from 'next/navigation';

import { getAuthSession } from '@/app/api/auth/_lib/getAuthSession';

import LoginEntry from './LoginEntry';

import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: '로그인',
  description:
    '인비아(Invia) 로그인 페이지입니다. Google 계정으로 로그인해 모바일 청첩장·초대장을 만들고 관리하세요.',
  alternates: {
    canonical: '/login',
  },
  robots: {
    index: false,
    follow: false,
    nocache: true,
  },
};

// 로그인 진입(/login)은 외부 링크·북마크로 직접 들어오는 경로다.
// 로그인은 홈의 로그인 모달과 같은 Google OAuth 흐름을 쓰며, 이미 로그인한
// 사용자는 대시보드로 보내 /login 이 404 화면을 띄우지 않게 한다.
export default async function LoginPage() {
  const session = await getAuthSession();

  if (session.isLoggedIn) {
    redirect('/dashboard');
  }

  return <LoginEntry />;
}
