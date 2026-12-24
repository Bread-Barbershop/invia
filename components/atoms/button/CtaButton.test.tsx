import { render, screen } from '@testing-library/react';

import { CtaButton } from './CtaButton';
import { ctaButtonVariants } from './ctaButton.style';

describe('CtaButton', () => {
  it('기본은 검정 바탕의 44px 버튼이고 submit이 아닌 button으로 동작한다', () => {
    render(<CtaButton>표지 고르기</CtaButton>);

    const button = screen.getByRole('button', { name: '표지 고르기' });
    expect(button).toHaveAttribute('type', 'button');
    expect(button).toHaveClass(
      'bg-cta',
      'hover:bg-cta-hover',
      'active:bg-cta-pressed',
      'min-h-11',
      'rounded-lg'
    );
  });

  it('바탕색은 토큰만 쓰고 검정을 직접 적지 않는다', () => {
    const classes = [
      ctaButtonVariants(),
      ctaButtonVariants({ tone: 'outline', size: 'sm', shape: 'pill' }),
    ].join(' ');

    expect(classes).not.toMatch(/bg-black|#[0-9a-f]{3,6}/i);
  });

  it('테두리형·작은 크기·알약 모양을 고를 수 있다', () => {
    render(
      <CtaButton tone="outline" size="sm" shape="pill">
        닫기
      </CtaButton>
    );

    const button = screen.getByRole('button', { name: '닫기' });
    expect(button).toHaveClass('border', 'bg-white', 'h-8', 'rounded-full');
    expect(button).not.toHaveClass('bg-cta');
  });

  it('화면마다 필요한 너비·여백은 className으로 덮어쓴다', () => {
    render(<CtaButton className="w-full px-3">링크 복사</CtaButton>);

    const button = screen.getByRole('button', { name: '링크 복사' });
    expect(button).toHaveClass('w-full', 'px-3');
    expect(button).not.toHaveClass('px-5');
  });

  it('비활성일 때 누를 수 없고 흐리게 표시한다', () => {
    render(<CtaButton disabled>다시 시도</CtaButton>);

    const button = screen.getByRole('button', { name: '다시 시도' });
    expect(button).toBeDisabled();
    expect(button).toHaveClass(
      'disabled:cursor-not-allowed',
      'disabled:opacity-50'
    );
  });
});
