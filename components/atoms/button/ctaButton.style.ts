import { cva } from 'class-variance-authority';

import type { VariantProps } from 'class-variance-authority';

/**
 * 서비스 화면의 주요 행동 버튼(CTA) 공용 스타일.
 *
 * 화면마다 검정 버튼을 직접 만들면서 바탕색(#000, #121212, #202020)과
 * 누름·초점·비활성 표시가 제각각이었다. 색은 `--color-cta*` 토큰 한 벌만 쓰고,
 * 크기와 모서리는 아래 선택지 안에서 고른다.
 *
 * 링크처럼 `<button>`이 아닌 요소에는 이 함수가 돌려주는 클래스를 그대로 쓴다.
 */
export const ctaButtonVariants = cva(
  'inline-flex cursor-pointer select-none items-center justify-center gap-2 font-pretendard font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cta disabled:cursor-not-allowed disabled:opacity-50',
  {
    variants: {
      tone: {
        solid:
          'bg-cta text-white hover:bg-cta-hover active:bg-cta-pressed disabled:hover:bg-cta',
        outline:
          'border border-border-button bg-white text-text-plain hover:bg-btn-hover active:bg-btn-inactive disabled:hover:bg-white',
      },
      size: {
        /** 좁은 안내 줄 안의 버튼 (32px) */
        sm: 'h-8 px-3 text-[13px] leading-4',
        /** 기본. 손가락으로 누르기 충분한 44px */
        md: 'min-h-11 px-5 text-sm',
      },
      shape: {
        rounded: 'rounded-lg',
        pill: 'rounded-full',
      },
    },
    defaultVariants: {
      tone: 'solid',
      size: 'md',
      shape: 'rounded',
    },
  }
);

export type CtaButtonVariants = VariantProps<typeof ctaButtonVariants>;
