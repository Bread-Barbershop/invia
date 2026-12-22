'use client';

import { EditorErrorBoundary } from '@/components/molecules/editor-error-boundary/EditorErrorBoundary';
import { EditorBgmPlayerProvider } from '@/components/organisms/bgm/context/EditorBgmPlayerContext';
import LeftPanel from '@/widgets/editor/leftPanel/LeftPanel';
import MenuPanel from '@/widgets/editor/menuPanel/OrderPanel';
import Preview from '@/widgets/editor/preview/Preview';
import RightPanel from '@/widgets/editor/rightPanel/RightPanel';
import { FabricProvider } from '@/widgets/mainPoster/context/FabricContext';

import type { RefObject } from 'react';

/**
 * 저장된 초대장 편집 화면의 본체. 데이터 준비가 끝난 뒤에만 내려받아
 * 라우트 진입 청크에서 편집기 무거운 모듈을 분리한다.
 */
function SavedEditorWorkspace({
  initialPoster,
  audienceName,
  toolbarRef,
}: {
  initialPoster: string;
  audienceName?: string;
  toolbarRef: RefObject<HTMLDivElement | null>;
}) {
  return (
    <FabricProvider initialData={initialPoster}>
      <EditorBgmPlayerProvider>
        <div className="w-full h-full bg-[#E7E9EB] flex flex-col gap-13 justify-center overflow-x-auto overflow-y-hidden">
          <div className="min-w-[1340px] flex justify-between items-center">
            <EditorErrorBoundary
              label="왼쪽 편집 패널"
              title="왼쪽 편집 패널을 불러오지 못했어요."
              className="ml-5 w-93.75 shrink-0"
            >
              <LeftPanel />
            </EditorErrorBoundary>
            <div className="flex gap-[clamp(20px,calc(20px+(32-20)*((100vw-1340px)/(1920-1340))),32px)] items-center">
              <div className="pl-[clamp(0px,calc(144*((100vw-1340px)/(1920-1340))),144px)]">
                <Preview toolbarRef={toolbarRef} />
              </div>
              <EditorErrorBoundary
                label="저장·공유 메뉴"
                title="저장·공유 메뉴를 불러오지 못했어요."
                className="w-28 shrink-0"
              >
                <MenuPanel audienceName={audienceName} toolbarRef={toolbarRef} />
              </EditorErrorBoundary>
            </div>
            <EditorErrorBoundary
              label="우측 설정 패널"
              title="우측 설정 패널을 불러오지 못했어요."
              className="mr-5 w-93.75 shrink-0"
            >
              <RightPanel />
            </EditorErrorBoundary>
          </div>
        </div>
      </EditorBgmPlayerProvider>
    </FabricProvider>
  );
}

export default SavedEditorWorkspace;
