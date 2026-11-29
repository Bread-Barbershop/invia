import { Printer } from 'lucide-react';

import { buildPrintUrl } from './buildPrintUrl';
import { ShareActionLabel, shareRow } from './ShareActionLabel';

type Props = {
  url: string;
};

export function PrintInvitationAction({ url }: Props) {
  const printUrl = buildPrintUrl(url);
  if (!printUrl) return null;

  return (
    <a
      href={printUrl}
      target="_blank"
      rel="noopener noreferrer"
      className={`${shareRow} mt-2 border border-gray-200`}
      aria-label="인쇄용 초대장 열기 (새 탭)"
    >
      <ShareActionLabel
        icon={Printer}
        title="인쇄·PDF로 저장"
        detail="A4 종이 초대장·현장 안내용"
      />
    </a>
  );
}
