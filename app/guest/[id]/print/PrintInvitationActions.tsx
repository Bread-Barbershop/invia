'use client';

import { ArrowLeft, Printer } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

import { prepareInvitationPrint } from './prepareInvitationPrint';

type PrintInvitationActionsProps = {
  invitationHref: string;
  printable: boolean;
  autoPrint?: boolean;
};

export function PrintInvitationActions({
  invitationHref,
  printable,
  autoPrint = true,
}: PrintInvitationActionsProps) {
  const [status, setStatus] = useState(
    printable ? '인쇄할 내용을 준비하고 있어요.' : ''
  );
  const [printing, setPrinting] = useState(false);
  const autoPrinted = useRef(false);

  const openPrintDialog = async () => {
    setPrinting(true);
    setStatus('인쇄 창을 여는 중이에요.');
    try {
      await prepareInvitationPrint();
      window.print();
    } finally {
      setPrinting(false);
      setStatus('인쇄 창이 열리지 않으면 아래 인쇄하기를 눌러 주세요.');
    }
  };

  useEffect(() => {
    if (!printable || !autoPrint || autoPrinted.current) return;

    let cancelled = false;
    autoPrinted.current = true;
    void prepareInvitationPrint().then(() => {
      if (cancelled) return;
      setStatus('');
      window.print();
    });

    return () => {
      cancelled = true;
    };
  }, [autoPrint, printable]);

  return (
    <div className="invitation-print__bar" data-print-hide="">
      <div className="invitation-print__intro">
        <p className="invitation-print__title">인쇄용 초대장</p>
        <p className="invitation-print__hint" role="status" aria-live="polite">
          {printable
            ? status || 'A4 세로 · 화면의 버튼과 배경 효과는 인쇄에서 빠져요.'
            : '지금은 인쇄할 수 있는 초대장이 아니에요.'}
        </p>
      </div>
      <div className="invitation-print__actions">
        <a className="invitation-print__link" href={invitationHref}>
          <ArrowLeft size={16} aria-hidden="true" />
          초대장으로
        </a>
        {printable && (
          <button
            type="button"
            className="invitation-print__button"
            onClick={() => void openPrintDialog()}
            disabled={printing}
            aria-busy={printing}
          >
            <Printer size={16} aria-hidden="true" />
            인쇄하기
          </button>
        )}
      </div>
    </div>
  );
}
