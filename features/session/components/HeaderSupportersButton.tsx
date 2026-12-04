'use client';

import { ArrowUpRight, X } from 'lucide-react';
import Image from 'next/image';
import { useId, useRef } from 'react';

import naverLogo from '@/shared/assets/images/supporters/naver.png';
import woowaBrothersLogo from '@/shared/assets/images/supporters/woowa-brothers.jpg';
import { useBackdropDismiss } from '@/shared/hooks/useBackdropDismiss';

import styles from './HeaderSupportersButton.module.css';

const fontProviders = [
  {
    name: '네이버',
    copyright: 'NAVER Corporation',
    logo: naverLogo,
    logoClassName: 'w-[112%]',
    licenseUrl: '/font/licenses/naver.txt',
  },
  {
    name: '우아한형제들',
    copyright: 'Woowa Brothers Corporation',
    logo: woowaBrothersLogo,
    logoClassName: 'w-[125%]',
    licenseUrl: '/font/licenses/baemin.txt',
  },
];

export default function HeaderSupportersButton({
  className,
}: {
  className: string;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const backdropDismiss = useBackdropDismiss<HTMLDialogElement>(
    () => dialogRef.current?.close(),
    'outside-dialog'
  );
  const dialogId = useId();
  const titleId = `${dialogId}-title`;

  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        aria-controls={dialogId}
        onClick={() => dialogRef.current?.showModal()}
        className={className}
      >
        Supporters
      </button>

      <dialog
        ref={dialogRef}
        {...backdropDismiss}
        id={dialogId}
        aria-labelledby={titleId}
        className="group/font-providers fixed inset-0 m-auto max-h-[calc(100dvh_-_2rem)] w-[calc(100%_-_2rem)] max-w-md overflow-y-auto rounded-2xl border-0 bg-white p-6 text-text-plain shadow-xl backdrop:bg-black/40"
      >
        <div className="mb-5 flex items-center justify-between gap-4">
          {/*
           * 홈은 데스크톱·모바일 헤더가 함께 렌더되어 이 대화상자도 두 번 생긴다.
           * 대화상자 이름은 aria-labelledby로 충분하므로 제목을 h2로 두지 않아
           * 문서의 h2가 중복되지 않게 한다. (NEW-45)
           */}
          <p id={titleId} className="text-2xl font-bold">
            Fonted By
          </p>
          <form method="dialog">
            <button
              type="submit"
              aria-label="닫기"
              className="flex size-9 cursor-pointer items-center justify-center rounded-full text-neutral-600 hover:bg-neutral-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
            >
              <X size={19} aria-hidden="true" />
            </button>
          </form>
        </div>

        <ul className="grid grid-cols-2 gap-3 py-2 sm:gap-6">
          {fontProviders.map(provider => (
            <li
              key={provider.name}
              className="min-w-0 not-first:[--provider-fade-delay:80ms] motion-safe:group-open/font-providers:animate-[fade-in_var(--duration-fade)_ease-out_var(--provider-fade-delay,0ms)_both]"
            >
              <a
                href={provider.licenseUrl}
                target="_blank"
                rel="noreferrer"
                aria-label={`${provider.name} 글꼴 라이선스 전문 (새 탭)`}
                aria-describedby={`${dialogId}-${provider.name}-license`}
                className={`${styles.logoLink} group flex flex-col items-center gap-3 rounded-xl p-2 text-center focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-black`}
              >
                <span
                  className={`${styles.logoFrame} flex aspect-square w-full max-w-28 items-center justify-center rounded-2xl border border-neutral-200 bg-white`}
                >
                  <Image
                    src={provider.logo}
                    alt=""
                    unoptimized
                    className={`h-auto max-w-none shrink-0 ${provider.logoClassName}`}
                  />
                </span>
                <span className="flex items-center justify-center gap-1 text-sm font-semibold">
                  {provider.name}
                  <ArrowUpRight size={13} aria-hidden="true" />
                </span>
                <span
                  id={`${dialogId}-${provider.name}-license`}
                  className="min-h-8 text-[11px] leading-4 text-neutral-600 opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100 motion-reduce:transition-none [@media(hover:none)]:opacity-100"
                >
                  <span className="block">© {provider.copyright}</span>
                  SIL Open Font License 1.1
                </span>
              </a>
            </li>
          ))}
        </ul>
      </dialog>
    </>
  );
}
