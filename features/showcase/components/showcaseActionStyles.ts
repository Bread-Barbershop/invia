import { ctaButtonVariants } from '@/components/atoms/button/ctaButton.style';
import { cn } from '@/shared/utils/cn';

export const SHOWCASE_ACTION_CLASS_NAME = cn(
  ctaButtonVariants({ shape: 'pill' }),
  'w-[126px] max-w-full justify-self-center px-4 text-[13px]'
);
