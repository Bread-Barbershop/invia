import { FabricImage, type Canvas, type Textbox } from 'fabric';
import { ImagePlus, Plus } from 'lucide-react';
import Image from 'next/image';
import { useCallback, useEffect, useRef } from 'react';

import { useCompactEditor } from '@/features/editor/CompactEditorContext';
import { useEditorStore } from '@/shared/store/editorStore/useEditorStore';
import { cn } from '@/shared/utils/cn';

import { useFabricContext } from '../context/FabricContext';
import { isTextboxObject } from '../utils/fabricUtils';
import { getImagePanelMode } from '../utils/imageSlot';
import { placeNewText } from '../utils/mobilePosterText';
import { posterFieldForText } from '../utils/posterReviewFields';

import { MobileTextPreview } from './MobileTextPreview';

function posterTexts(canvas: Canvas) {
  return canvas
    .getObjects()
    .filter(isTextboxObject)
    .filter(
      object => object.visible && object.editable && !object.get('isLocked')
    );
}

function posterPhotos(canvas: Canvas) {
  return canvas.getObjects().filter(object => {
    const mode = getImagePanelMode(object);
    if (!object.visible || !mode) return false;
    return mode !== 'user-image' || !object.get('isLocked');
  });
}

// 표지에서 선택한 항목을 우선하고, 선택이 없을 때 첫 항목을 보여 준다.
export function selectPosterLayer(canvas: Canvas, tab: 'text' | 'image') {
  const active = canvas.getActiveObject();
  if (isTextboxObject(active) && active.isEditing) active.exitEditing();
  if (tab === 'image' && getImagePanelMode(active)) return;
  const layers = tab === 'text' ? posterTexts(canvas) : posterPhotos(canvas);
  if (layers.some(layer => layer === active)) return;
  if (layers.length) canvas.setActiveObject(layers[0]);
  else canvas.discardActiveObject();
  canvas.requestRenderAll();
}

function startNew(canvas: Canvas, tab: 'text' | 'image') {
  canvas.discardActiveObject();
  canvas.requestRenderAll();
  // selection:cleared는 배경색 탭으로 이동한다. 새 항목 입력 중에는 현재 탭을 유지한다.
  useEditorStore.getState().setActiveTab(tab);
}

export function MobilePosterText({ canvas }: { canvas: Canvas }) {
  const { createTextBox, syncActiveObjectInfo } = useFabricContext();
  const compact = useCompactEditor();
  const input = useRef<HTMLTextAreaElement>(null);
  const creating = useRef<Textbox | null>(null);
  const pending = useRef<Textbox | null>(null);
  const items = posterTexts(canvas);
  const current = items.find(item => item === canvas.getActiveObject());

  useEffect(() => {
    if (current?.isEditing) current.exitEditing();
  }, [current]);

  // 한글 조합 중에는 캔버스만 갱신하고 입력이 끝났을 때 한 번만 실행 취소 이력을 남긴다.
  const commit = useCallback(() => {
    const target = pending.current;
    pending.current = null;
    creating.current = null;
    if (!target || target.canvas !== canvas || canvas.disposed) return;
    if (target.text.trim()) canvas.fire('object:modified', { target });
    else {
      // 마지막 글자를 지우면 Fabric이 선택을 해제한다. 입력을 끝내도 다른 도구로 튀지 않게 한다.
      const keepTextTab =
        input.current?.isConnected &&
        canvas.getActiveObject() === target &&
        useEditorStore.getState().activeTab === 'text';
      canvas.remove(target);
      if (keepTextTab) useEditorStore.getState().setActiveTab('text');
      canvas.requestRenderAll();
    }
  }, [canvas]);
  useEffect(() => commit, [commit]);

  const wraps = Boolean(
    current && !current.text.includes('\n') && current.textLines?.length > 1
  );
  function fitLine() {
    if (!current || !wraps) return;
    const original = current.fontSize;
    // 명시적으로 입력한 줄바꿈은 유지하고, 자동으로 접힌 한 줄만 맞춘다.
    let low = 8,
      high = Math.floor(original);
    while (low < high) {
      const mid = Math.ceil((low + high) / 2);
      current.set('fontSize', mid);
      current.initDimensions();
      if (current.textLines.length === 1) low = mid;
      else high = mid - 1;
    }
    current.set('fontSize', Math.min(original, low));
    current.initDimensions();
    current.setCoords();
    canvas.fire('object:modified', { target: current });
    canvas.requestRenderAll();
    syncActiveObjectInfo(canvas);
  }

  function write(value: string) {
    if (!current) {
      if (!value) return;
      const layer = createTextBox(canvas, value);
      creating.current = layer;
      pending.current = layer;
      return;
    }
    if (!pending.current && !current.get('posterReviewField')) {
      const field = posterFieldForText(current.text);
      if (field) current.set('posterReviewField', field);
    }
    const previousHeight = current.height;
    current.set('text', value);
    if (creating.current === current && previousHeight !== current.height)
      placeNewText(canvas, current);
    else current.setCoords();
    canvas.requestRenderAll();
    pending.current = current;
    useEditorStore.getState().setIsDirty(true);
    syncActiveObjectInfo(canvas);
  }

  return (
    <div className="mx-5 mb-3 flex flex-col gap-2">
      {items.length > 0 && (
        <div className="flex items-center gap-2">
          <select
            aria-label="수정할 표지 문구"
            className="h-11 min-w-0 flex-1 truncate rounded-xl bg-bg-sub px-3 text-text-primary"
            value={current ? items.indexOf(current) : ''}
            onChange={event => {
              const target = items[Number(event.target.value)];
              if (!target) return;
              canvas.setActiveObject(target);
              canvas.requestRenderAll();
            }}
          >
            {!current && (
              <option value="" disabled>
                새 문구
              </option>
            )}
            {items.map((item, index) => (
              <option key={item.get('id') ?? index} value={index}>
                {index + 1}. {item.text.trim() || '빈 문구'}
              </option>
            ))}
          </select>
          <button
            type="button"
            className="flex h-11 shrink-0 items-center gap-1 rounded-xl bg-primary/10 px-3 text-sm font-semibold text-primary"
            onClick={() => {
              startNew(canvas, 'text');
              input.current?.focus();
            }}
          >
            <Plus size={16} />
            문구 추가
          </button>
        </div>
      )}
      {wraps && (
        <div className="flex items-center justify-between gap-2 rounded-xl bg-amber-50 px-3 text-xs text-amber-950 motion-safe:animate-fade-in">
          <span role="status">문구가 줄바꿈돼요. 겹침을 확인해 주세요.</span>
          <button
            type="button"
            className="min-h-11 shrink-0 font-semibold"
            onClick={event => {
              event.stopPropagation();
              fitLine();
            }}
          >
            한 줄에 맞추기
          </button>
        </div>
      )}
      <textarea
        ref={input}
        aria-label="표지 문구"
        placeholder="표지에 넣을 문구를 입력하세요"
        className="w-full resize-none rounded-xl border border-border-neutral bg-white px-3 py-2.5 leading-6 text-text-primary transition-colors duration-300 focus:border-primary focus:outline-none"
        rows={2}
        value={current?.text ?? ''}
        onChange={event => write(event.target.value)}
        onBlur={commit}
      />
      {compact && !compact.split && current && (
        <MobileTextPreview input={input} canvas={canvas} text={current} />
      )}
    </div>
  );
}

export function MobilePosterPhotos({ canvas }: { canvas: Canvas }) {
  const photos = posterPhotos(canvas);
  if (!photos.length) return null;
  const active = canvas.getActiveObject();
  return (
    <div className="mx-5 mb-3">
      <div
        role="group"
        aria-label="교체할 표지 사진 선택"
        className="flex items-center gap-2 overflow-x-auto pb-1"
      >
        {photos.map((photo, index) => {
          const src = photo instanceof FabricImage ? photo.getSrc() : '';
          return (
            <button
              key={photo.get('id') ?? index}
              type="button"
              aria-label={`표지 사진 ${index + 1}`}
              aria-pressed={active === photo}
              onClick={() => {
                canvas.setActiveObject(photo);
                canvas.requestRenderAll();
              }}
              className={cn(
                'relative size-14 shrink-0 overflow-hidden rounded-xl border-2 bg-bg-sub p-0.5 transition-colors duration-300',
                active === photo ? 'border-primary' : 'border-transparent'
              )}
            >
              {src ? (
                <Image
                  unoptimized
                  width={48}
                  height={48}
                  alt=""
                  src={src}
                  className="size-full rounded-lg object-cover"
                />
              ) : (
                <ImagePlus className="mx-auto" size={18} />
              )}
              <span className="absolute bottom-1 left-1 rounded-md bg-black/60 px-1.5 text-xs text-white">
                {index + 1}
              </span>
            </button>
          );
        })}
        <button
          type="button"
          className="flex size-14 shrink-0 flex-col items-center justify-center gap-1 rounded-xl bg-bg-sub text-xs font-medium"
          onClick={() => startNew(canvas, 'image')}
        >
          <Plus size={16} />
          추가
        </button>
      </div>
    </div>
  );
}
