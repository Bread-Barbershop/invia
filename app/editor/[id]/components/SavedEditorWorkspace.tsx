'use client';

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
            <LeftPanel />
            <div className="flex gap-[clamp(20px,calc(20px+(32-20)*((100vw-1340px)/(1920-1340))),32px)] items-center">
              <div className="pl-[clamp(0px,calc(144*((100vw-1340px)/(1920-1340))),144px)]">
                <Preview toolbarRef={toolbarRef} />
              </div>
              <MenuPanel audienceName={audienceName} toolbarRef={toolbarRef} />
            </div>
            <RightPanel />
          </div>
        </div>
      </EditorBgmPlayerProvider>
    </FabricProvider>
  );
}

export default SavedEditorWorkspace;
