import { ReactNode } from 'react';

import { PublicSessionProvider } from '@/features/session/components/PublicSessionProvider';

export default function HomeLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return <PublicSessionProvider>{children}</PublicSessionProvider>;
}
