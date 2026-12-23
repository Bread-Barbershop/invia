import DashboardShell from '@/features/session/components/DashboardShell';
import { buildPageMetadata } from '@/shared/config/pageMetadata';

import FaqContent from './components/FaqContent';
import { FAQ_ITEMS, faqAnswerText } from './data';

import type { Metadata } from 'next';

export const metadata: Metadata = buildPageMetadata({
  title: 'FAQ',
  socialTitle: 'FAQ | Invia',
  description: 'Invia 서비스 이용에 관한 자주 묻는 질문과 답변입니다.',
  path: '/faq',
});

const faqJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: FAQ_ITEMS.map(item => ({
    '@type': 'Question',
    name: item.question,
    acceptedAnswer: {
      '@type': 'Answer',
      text: faqAnswerText(item),
    },
  })),
};

function FaqPage() {
  return (
    <DashboardShell publicPage>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(faqJsonLd).replace(/</g, '\\u003c'),
        }}
      />
      <FaqContent />
    </DashboardShell>
  );
}

export default FaqPage;
