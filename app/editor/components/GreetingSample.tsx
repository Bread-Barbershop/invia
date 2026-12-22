import { useEffect } from 'react';

import GreetingPreview from '@/components/organisms/greeting/GreetingPreview';
import { GuestSurfaceProvider } from '@/components/organisms/wrapper/GuestSurfaceContext';
import { hasCustomFontFace, loadCustomFont } from '@/shared/fonts/fontLoader';
import { InvitationStyleProvider } from '@/shared/hooks/InvitationStyleContext';
import type { EditorBlock } from '@/shared/types/block';

import type { SavedData } from '../[id]/types/savedata';

export default function GreetingSample({
  block,
  line,
  bulkData,
}: {
  block: EditorBlock<'greeting'>;
  line: string;
  bulkData: SavedData['bulkData'];
}) {
  useEffect(() => {
    if (typeof FontFace === 'undefined') return;
    for (const { font, fontWeight } of [
      bulkData.titleData,
      bulkData.bodyData,
    ]) {
      if (hasCustomFontFace(font, fontWeight)) {
        void loadCustomFont(font, fontWeight).catch(() => {});
      }
    }
  }, [bulkData.titleData, bulkData.bodyData]);

  return (
    <GuestSurfaceProvider>
      <InvitationStyleProvider
        titleData={bulkData.titleData}
        bodyData={bulkData.bodyData}
      >
        <GreetingPreview
          className="text-center break-keep [overflow-wrap:anywhere]"
          blockInfo={{
            ...block,
            props: { ...block.props, title: line.trim() || block.props.title },
          }}
        />
      </InvitationStyleProvider>
    </GuestSurfaceProvider>
  );
}
