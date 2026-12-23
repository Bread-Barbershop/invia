import { useEffect, useRef, type RefObject } from 'react';

import { textPreviewCrop } from '../utils/mobilePosterText';

import type { Canvas, Textbox } from 'fabric';

const WIDTH = 375;
const HEIGHT = 124;

// 표지의 실제 합성 결과에서 문구 주변만 읽는다. 폰트나 사진 레이어를 따로 렌더링하지 않는다.
export function MobileTextPreview({
  canvas,
  text,
  input,
}: {
  canvas: Canvas;
  text: Textbox;
  input: RefObject<HTMLTextAreaElement | null>;
}) {
  const preview = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const frame = preview.current;
    if (!frame) return;
    const ctx = frame.getContext('2d');
    if (!ctx) return;
    const source = canvas.getElement();
    // 시트 뒤의 캔버스가 그려지는 동안만 편집 핸들을 숨긴다. 저장·실행 취소 데이터에는 남기지 않는다.
    let controls: Pick<Textbox, 'hasControls' | 'hasBorders'> | undefined;
    const hideControls = ({ ctx }: { ctx: CanvasRenderingContext2D }) => {
      if (
        ctx.canvas !== source ||
        controls ||
        canvas.getActiveObject() !== text
      )
        return;
      controls = { hasControls: text.hasControls, hasBorders: text.hasBorders };
      text.hasControls = false;
      text.hasBorders = false;
    };
    const restore = () => {
      if (!controls) return;
      Object.assign(text, controls);
      controls = undefined;
    };
    const draw = (event: { ctx: CanvasRenderingContext2D }) => {
      if (event.ctx.canvas !== source) return;
      restore();
      if (canvas.disposed || text.canvas !== canvas) return;
      if (!source.width || !source.height || !canvas.width || !canvas.height)
        return;
      const { height, y } = textPreviewCrop(canvas, text, HEIGHT);
      const scale = source.height / canvas.height;
      const destWidth = Math.min(
        frame.width,
        (frame.height * canvas.width) / height
      );
      ctx.clearRect(0, 0, frame.width, frame.height);
      ctx.drawImage(
        source,
        0,
        y * scale,
        source.width,
        height * scale,
        (frame.width - destWidth) / 2,
        0,
        destWidth,
        frame.height
      );
    };
    canvas.on('before:render', hideControls);
    canvas.on('after:render', draw);
    canvas.requestRenderAll();
    return () => {
      restore();
      canvas.off('before:render', hideControls);
      canvas.off('after:render', draw);
      if (!canvas.disposed) canvas.requestRenderAll();
    };
  }, [canvas, text]);

  useEffect(() => {
    const field = input.current;
    const frame = preview.current;
    const panel = field?.closest('[data-tool]');
    if (!field || !frame || !panel) return;
    // 키보드가 열려도 입력란과 미리보기가 함께 들어가면 두 영역을 한 번에 보여 준다.
    const reveal = () => {
      if (document.activeElement !== field) return;
      const box = panel.getBoundingClientRect();
      const bottom = frame.getBoundingClientRect().bottom;
      if (
        bottom > box.bottom &&
        bottom - field.getBoundingClientRect().top + 8 <= box.height
      )
        panel.scrollBy({
          top: ((bottom - box.bottom + 8) * panel.clientHeight) / box.height,
          behavior: window.matchMedia('(prefers-reduced-motion: reduce)')
            .matches
            ? 'instant'
            : 'smooth',
        });
    };
    let raf = 0;
    const schedule = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(reveal);
    };
    field.addEventListener('focus', schedule);
    field.addEventListener('input', schedule);
    const observer = new ResizeObserver(schedule);
    observer.observe(panel);
    return () => {
      field.removeEventListener('focus', schedule);
      field.removeEventListener('input', schedule);
      cancelAnimationFrame(raf);
      observer.disconnect();
    };
  }, [input, text]);
  return (
    <canvas
      ref={preview}
      aria-label="문구 주변 표지 미리보기"
      role="img"
      width={WIDTH * 2}
      height={HEIGHT * 2}
      className="pointer-events-none block w-full rounded-xl border border-black/10 bg-neutral-100 motion-safe:animate-fade-in"
    />
  );
}
