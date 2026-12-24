import { cn } from '@/shared/utils/cn';

import { ctaButtonVariants } from './ctaButton.style';

import type { CtaButtonVariants } from './ctaButton.style';
import type { ComponentProps } from 'react';

export type CtaButtonProps = ComponentProps<'button'> & CtaButtonVariants;

/** 서비스 화면의 주요 행동 버튼. 색과 상태 표시는 `ctaButtonVariants`를 따른다. */
export function CtaButton({
  tone,
  size,
  shape,
  type = 'button',
  className,
  ...props
}: CtaButtonProps) {
  return (
    <button
      type={type}
      className={cn(ctaButtonVariants({ tone, size, shape }), className)}
      {...props}
    />
  );
}
