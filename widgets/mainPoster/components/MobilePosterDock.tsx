import { Check, PencilLine, Redo2, Undo2 } from 'lucide-react';
import { useEffect, useState } from 'react';

import { useEditorStore } from '@/shared/store/editorStore/useEditorStore';

import { useFabricContext } from '../context/FabricContext';
import { containsFrameTarget, isFrameTarget } from '../utils/imageSlot';

export function MobilePosterDock({
  edit,
  finish,
}: {
  edit: () => void;
  finish: () => void;
}) {
  const {
    canvas,
    saveHistory,
    activeInfo,
    toggleDrawingMode,
    drawingType,
    handleDeleteShape,
    moveUp,
    moveDown,
    lock,
    unLock,
    undo,
    redo,
    canUndo,
    canRedo,
    duplicate,
  } = useFabricContext();
  const drawing = useEditorStore(state => state.activeTab === 'graphic');
  const config = useEditorStore(state => state.drawingConfig);
  const [adding, setAdding] = useState(false);
  const active = canvas?.getActiveObject();
  const locked = activeInfo.isLocked;
  const frame = Boolean(
    active &&
    canvas &&
    (isFrameTarget(active) || containsFrameTarget(canvas.getActiveObjects()))
  );

  useEffect(() => {
    // 첫 획도 되돌릴 수 있도록 직접 배치에 들어갈 때 현재 캔버스를 기록한다.
    if (canvas) saveHistory();
  }, [canvas, saveHistory]);

  useEffect(() => {
    if (!drawing || !canvas) return;
    toggleDrawingMode(canvas, {
      enable: true,
      type: drawingType,
      color: config.color,
      config: { width: config.width },
    });
    canvas.discardActiveObject();
    return () => {
      if (!canvas.disposed) toggleDrawingMode(canvas, { enable: false });
    };
  }, [canvas, drawing, config, drawingType, toggleDrawingMode]);

  function add(tab: 'text' | 'image' | 'graphic' | 'sticker') {
    canvas?.discardActiveObject();
    canvas?.requestRenderAll();
    useEditorStore.getState().setActiveTab(tab);
    edit();
  }
  return (
    <div data-canvas="true" className="mx-auto w-full max-w-[480px] px-1">
      {adding ? (
        <div
          role="group"
          aria-label="추가할 항목"
          className="flex motion-safe:animate-fade-in"
        >
          <button type="button" onClick={() => add('text')}>
            문구
          </button>
          <button type="button" onClick={() => add('image')}>
            사진
          </button>
          <button type="button" onClick={() => add('graphic')}>
            그리기
          </button>
          <button type="button" onClick={() => add('sticker')}>
            스티커
          </button>
        </div>
      ) : active && canvas && !drawing ? (
        <div
          role="group"
          aria-label="선택한 개체"
          className="flex rounded-xl bg-neutral-50 motion-safe:animate-fade-in"
        >
          {!frame && (
            <button
              type="button"
              disabled={locked}
              onClick={() => void duplicate()}
            >
              복제
            </button>
          )}
          <button
            type="button"
            disabled={locked}
            onClick={() => moveDown(active)}
          >
            뒤로
          </button>
          <button
            type="button"
            disabled={locked}
            onClick={() => moveUp(active)}
          >
            앞으로
          </button>
          <button
            type="button"
            onClick={() => (locked ? unLock(active) : lock(active))}
          >
            {locked ? '잠금 해제' : '잠금'}
          </button>
          <button
            type="button"
            disabled={locked}
            onClick={() => {
              void handleDeleteShape(canvas, undefined, true);
              useEditorStore.getState().setIsDirty(true);
            }}
          >
            <span className="text-red-600">삭제</span>
          </button>
        </div>
      ) : null}
      <div className="flex items-center gap-1">
        <button
          type="button"
          aria-label="되돌리기"
          disabled={!canUndo}
          onClick={() => void undo()}
        >
          <Undo2 size={18} />
        </button>
        <button
          type="button"
          aria-label="다시 실행"
          disabled={!canRedo}
          onClick={() => void redo()}
        >
          <Redo2 size={18} />
        </button>
        {drawing ? (
          <button
            type="button"
            onClick={() => useEditorStore.getState().setActiveTab('background')}
          >
            이동
          </button>
        ) : (
          <button
            type="button"
            aria-expanded={adding}
            onClick={() => setAdding(!adding)}
          >
            {adding ? '접기' : '추가'}
          </button>
        )}
        <button type="button" onClick={edit} style={{ flex: 1.7 }}>
          <PencilLine size={15} />
          {drawing ? '펜 설정' : '표지 편집'}
        </button>
        <button
          type="button"
          onClick={finish}
          style={{ background: '#202226', color: 'white', flex: 1.3 }}
        >
          <Check size={16} />
          완료
        </button>
      </div>
    </div>
  );
}
