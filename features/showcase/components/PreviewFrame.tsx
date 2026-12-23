'use client';

import { useEffect, useState, type RefObject } from 'react';

function syncPreviewPosterLayout(frame: HTMLIFrameElement | null) {
  frame?.contentDocument?.documentElement?.toggleAttribute(
    'data-showcase-desktop-preview',
    window.innerWidth >= 800
  );
}

export default function PreviewFrame({
  id,
  name,
  iframeRef,
  onOpen,
}: {
  id: string;
  name: string;
  iframeRef: RefObject<HTMLIFrameElement | null>;
  onOpen?: () => void;
}) {
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const handleResize = () => syncPreviewPosterLayout(iframeRef.current);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [iframeRef]);

  return (
    <>
      {!isLoaded && (
        <div
          role="status"
          className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-[#FAF9F6] text-[12px] text-black/50"
        >
          <span className="size-6 animate-spin rounded-full border border-black/10 border-t-black/60" />
          초대장을 펼치고 있어요
        </div>
      )}
      <iframe
        ref={iframeRef}
        data-showcase-preview=""
        title={`${name} 초대장 내용`}
        src={`/showcase/${id}`}
        onLoad={event => {
          syncPreviewPosterLayout(event.currentTarget);
          setIsLoaded(true);
          onOpen?.();
        }}
        className={`h-full w-full border-0 transition-opacity duration-(--duration-fade) motion-reduce:transition-none ${isLoaded ? 'opacity-100' : 'opacity-0'}`}
      />
    </>
  );
}
