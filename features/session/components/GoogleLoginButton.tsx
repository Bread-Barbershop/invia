import Image from 'next/image';

import { cn } from '@/shared/utils/cn';

import type { ButtonHTMLAttributes, Ref } from 'react';

interface GoogleLoginButtonProps extends Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  'children' | 'type'
> {
  isLoading?: boolean;
  ref?: Ref<HTMLButtonElement>;
}

// 로그인 화면, 로그인 창, 저장 창이 모두 같은 Google 버튼을 쓴다.
function GoogleLoginButton({
  isLoading = false,
  disabled,
  className,
  ref,
  ...props
}: GoogleLoginButtonProps) {
  return (
    <button
      ref={ref}
      type="button"
      disabled={disabled || isLoading}
      aria-busy={isLoading || undefined}
      className={cn(
        'relative flex h-11 w-full cursor-pointer items-center justify-center rounded-[8px] bg-white px-2 py-1.5 text-[15px] font-medium text-[#111827] ring-1 ring-[#EBEBEB] ring-inset transition-colors enabled:hover:bg-[#FAFAFB] enabled:active:bg-[#F5F8FF] disabled:cursor-not-allowed disabled:opacity-60',
        className
      )}
      {...props}
    >
      {/* 버튼 글자가 이미 Google을 말하므로 아이콘은 읽지 않게 한다. */}
      <Image
        src="/assets/icons/google-icon.svg"
        alt=""
        width={32}
        height={32}
        className="absolute left-2"
      />
      {isLoading ? '로그인 중…' : 'Google로 계속하기'}
    </button>
  );
}

export default GoogleLoginButton;
