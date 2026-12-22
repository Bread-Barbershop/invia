import { useCompactEditor } from '@/features/editor/CompactEditorContext';

/**
 * 표지를 고르지 않은 초대장(본문 블록만 있는 상태)에서, 편집기 캔버스 상단의
 * 빈 흰 표지 자리에 표시하는 안내. 클릭 한 번으로 표지 디자인 패널을 연다.
 */
export default function EmptyPosterGuide({
  onChoosePoster,
}: {
  onChoosePoster: () => void;
}) {
  const compact = useCompactEditor();
  return (
    <div className="pointer-events-none absolute inset-0 z-30 flex flex-col items-center justify-center gap-3 bg-white px-8 text-center font-pretendard">
      <p className="text-[11px] font-bold tracking-[0.2em] text-[#9CA3AF]">
        COVER
      </p>
      <div className="flex flex-col gap-1.5">
        <h2
          id="editor-empty-poster-title"
          className="break-keep text-lg font-bold leading-7 text-text-plain"
        >
          표지를 아직 고르지 않았어요
        </h2>
        <p className="break-keep text-[13px] leading-6 text-text-secondary">
          표지를 고르면 하객이 가장 먼저 보는 초대장 첫 화면이 채워져요.
        </p>
      </div>
      <button
        type="button"
        aria-describedby="editor-empty-poster-title"
        className="pointer-events-auto mt-1 min-h-11 w-full max-w-[220px] cursor-pointer rounded-lg bg-bg-plain px-5 text-sm font-semibold text-white transition-colors hover:bg-[#202020] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        onClick={() => {
          onChoosePoster();
          compact?.open('design');
        }}
      >
        표지 고르기
      </button>
    </div>
  );
}
