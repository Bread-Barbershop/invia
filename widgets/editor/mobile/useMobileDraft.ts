import { useEffect, useEffectEvent, useState } from 'react';

import { useBgmStore } from '@/components/organisms/bgm/store/useBgmStore';
import { useEditorStore } from '@/shared/store/editorStore/useEditorStore';

import type { useInvitationUpload } from '../preview/hooks/useInvitationUpload';

type State = 'waiting' | 'saving' | 'saved' | 'failed';

// 기기 보관 동의는 편집 세션 안에서만 유지한다. Drive에 저장된 초대장은 제외한다.
export function useMobileDraft(upload: ReturnType<typeof useInvitationUpload>) {
  const [enabled, setEnabled] = useState(false);
  const [status, setStatus] = useState<State>('waiting');
  const uuid = useEditorStore(state => state.invitationUuid);
  const available = Boolean(upload.keepDraft && !uuid);
  const persist = useEffectEvent(async () => upload.keepDraft?.());
  const active = enabled && available && !upload.isLoading;

  useEffect(() => {
    if (!active) return;
    let stopped = false;
    let pending = false;
    let revision = 0;
    let timeout: number | undefined;
    async function flush() {
      if (stopped || pending || !useEditorStore.getState().isDirty) return;
      pending = true;
      const saving = revision;
      setStatus('saving');
      let written = false;
      try {
        written = Boolean(await persist());
      } catch {
        written = false;
      }
      pending = false;
      if (stopped) return;
      if (saving !== revision) schedule();
      else setStatus(written ? 'saved' : 'failed');
    }
    function schedule() {
      revision++;
      window.clearTimeout(timeout);
      setStatus('waiting');
      timeout = window.setTimeout(() => void flush(), 1400);
    }
    function onHide() {
      if (document.visibilityState === 'hidden') {
        window.clearTimeout(timeout);
        void flush();
      }
    }
    schedule();
    const stop = useEditorStore.subscribe(
      state => state.editRevision,
      schedule
    );
    const stopBgm = useBgmStore.subscribe((next, prev) => {
      if (
        next.selectedBgmId !== prev.selectedBgmId ||
        next.volume !== prev.volume ||
        next.isLoop !== prev.isLoop ||
        next.userFile !== prev.userFile
      )
        schedule();
    });
    document.addEventListener('visibilitychange', onHide);
    return () => {
      stopped = true;
      stop();
      stopBgm();
      window.clearTimeout(timeout);
      document.removeEventListener('visibilitychange', onHide);
    };
  }, [active]);
  return { enabled, setEnabled, available, status: active ? status : null };
}
