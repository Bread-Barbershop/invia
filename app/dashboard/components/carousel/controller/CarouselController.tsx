import { Pause, Play } from 'lucide-react';

import { dashboardCarouselLayout } from '../carouselLayout';

import ControlButton from './ControlButton';

type AutoScrollControl = {
  /** 자동 넘김이 멈춰 있는지. 토글 버튼의 `aria-pressed`로 그대로 쓰인다. */
  paused: boolean;
  onToggle: () => void;
};

type CarouselControllerProps = {
  onMove: (direction: 'left' | 'right') => void;
  previousLabel?: string;
  nextLabel?: string;
  /** 넘겨 주면 화살표 사이에 자동 넘김 일시정지/재생 토글을 함께 그린다. */
  autoScroll?: AutoScrollControl;
};

const controlClassName =
  'flex justify-center items-center size-11 rounded-full bg-[#EEEEF2] cursor-pointer transition-colors hover:bg-[#E5E7EB]';

function AutoScrollToggle({ paused, onToggle }: AutoScrollControl) {
  const Icon = paused ? Play : Pause;

  return (
    <button
      type="button"
      aria-label="자동 넘김"
      aria-pressed={paused}
      title={paused ? '자동 넘김 다시 재생' : '자동 넘김 멈춤'}
      onClick={onToggle}
      className={controlClassName}
    >
      <Icon strokeWidth={3} className="text-[#6B7280]" />
    </button>
  );
}

function CarouselController({
  onMove,
  previousLabel = '이전 초대장',
  nextLabel = '다음 초대장',
  autoScroll,
}: CarouselControllerProps) {
  return (
    <div
      data-carousel-control
      className="flex w-full items-center justify-center gap-6 border border-white/30 bg-white/10 backdrop-blur-md"
      style={{ height: dashboardCarouselLayout.controllerHeight }}
    >
      <ControlButton
        type="left"
        aria-label={previousLabel}
        title={previousLabel}
        onClick={() => onMove('left')}
      />
      {autoScroll && <AutoScrollToggle {...autoScroll} />}
      <ControlButton
        type="right"
        aria-label={nextLabel}
        title={nextLabel}
        onClick={() => onMove('right')}
      />
    </div>
  );
}
export default CarouselController;
