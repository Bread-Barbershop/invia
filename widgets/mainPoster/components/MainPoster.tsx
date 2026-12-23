'use client';

import { AnimatePresence, motion } from 'framer-motion';
// import { useSearchParams } from 'next/navigation';
import { useShallow } from 'zustand/shallow';

import { UtilityButton } from '@/components/atoms/button';
// import { Label } from '@/components/atoms/label/Label';
import { NavigationBar } from '@/components/molecules/navigation-bar/NavigationBar';
import { useCompactEditor } from '@/features/editor/CompactEditorContext';
import { useEditorStore } from '@/shared/store/editorStore/useEditorStore';
import { cn } from '@/shared/utils/cn';
import { PANEL_PHASE_SECONDS } from '@/shared/utils/motionSettings';
import { useFabricContext } from '@/widgets/mainPoster/context/FabricContext';

import { BackgroundColorPanel } from './background/BackgroundColorPanel';
import { GraphicPanel } from './graphic/GraphicPanel';
import { ImagePanel } from './image/ImagePanel';
import {
  MobilePosterPhotos,
  MobilePosterText,
  selectPosterLayer,
} from './MobilePosterFields';
import { RichTextPanel } from './richtext/RichTextPanel';
import { ShapePanel } from './shape/ShapePanel';
import { SlotPanel } from './slot/SlotPanel';
import { StickerPanel } from './sticker/StickerPanel';

export const MainPoster = () => {
  const compact = useCompactEditor();
  const { activeTab, setActiveTab } = useEditorStore(
    useShallow(state => ({
      activeTab: state.activeTab,
      setActiveTab: state.setActiveTab,
    }))
  );
  // const searchParams = useSearchParams();
  // const isAdmin = searchParams.get('type') === 'admin';
  // const { canvas, exportCanvasPreview, exportIntersectedJSON, createTextBox } =
  //   useFabricContext();
  const { canvas, createTextBox, toggleDrawingMode } = useFabricContext();

  if (!canvas) return null;

  const chooseTab = (tab: 'text' | 'image' | 'background') => {
    if (canvas.isDrawingMode) toggleDrawingMode(canvas, { enable: false });
    if (compact && tab !== 'background') selectPosterLayer(canvas, tab);
    setActiveTab(tab);
  };

  const PanelItems = [
    {
      id: 'background',
      value: '배경색',
      onClick: () => {
        chooseTab('background');
      },
    },
    {
      id: 'text',
      value: '텍스트',
      onClick: () => {
        chooseTab('text');
      },
    },
    {
      id: 'image',
      value: '이미지',
      onClick: () => {
        chooseTab('image');
      },
    },
    {
      id: 'graphic',
      value: '그리기',
      onClick: () => {
        setActiveTab('graphic');
      },
    },
    {
      id: 'sticker',
      value: '스티커',
      onClick: () => {
        if (canvas.isDrawingMode) toggleDrawingMode(canvas, { enable: false });
        setActiveTab('sticker');
      },
    },
  ];

  // const handleDownloadImage = () => {
  //   const preview = exportCanvasPreview();
  //   if (!preview) return;
  //   const link = document.createElement('a');
  //   link.href = preview.dataUrl;
  //   link.download = preview.name;
  //   link.click();
  // };

  // const handleDownloadJSON = () => {
  //   const json = exportIntersectedJSON();
  //   if (!json) return;
  //   const blob = new Blob([JSON.stringify(json, null, 2)], {
  //     type: 'application/json',
  //   });
  //   const url = URL.createObjectURL(blob);
  //   const link = document.createElement('a');
  //   link.href = url;
  //   link.download = 'template.json';
  //   link.click();
  //   URL.revokeObjectURL(url);
  // };

  if (!canvas) return null;

  return (
    <div
      className="flex w-full flex-col items-center pb-3.5 max-h-[812px] overflow-y-scroll overflow-x-hidden scrollbar-hide"
      data-canvas="true"
    >
      {/* {isAdmin && (
        <div className="flex gap-2 w-full py-3">
          <Label className="text-sm text-text-secondary">개발용</Label>
          <UtilityButton
            size="sm"
            className="flex-1"
            onClick={handleDownloadImage}
          >
            이미지 다운로드
          </UtilityButton>
          <UtilityButton
            size="sm"
            className="flex-1"
            onClick={handleDownloadJSON}
          >
            데이터 다운로드
          </UtilityButton>
        </div>
      )} */}

      <div className="w-full px-5">
        {!compact && (
          <NavigationBar
            action={
              activeTab === 'text' ? (
                <UtilityButton
                  size="md"
                  variant="primary"
                  className="text-sm"
                  onClick={() => createTextBox(canvas)}
                >
                  텍스트 추가
                </UtilityButton>
              ) : null
            }
            direction="right"
          >
            포스터
          </NavigationBar>
        )}

        <div className="w-full h-11 flex gap-2 items-center justify-center bg-white rounded-lg user-select-none">
          {PanelItems.map(item => {
            const isActive =
              activeTab === item.id ||
              (activeTab === 'template' && item.id === 'image');

            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={isActive}
                className={cn(
                  'h-8 w-[54px] text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-primary',
                  !isActive && 'text-text-secondary',
                  isActive &&
                    (item.id === 'sticker'
                      ? 'rounded-md bg-primary/10 font-semibold text-primary'
                      : 'border-b text-text-primary')
                )}
                onClick={item.onClick}
              >
                <p>{item.value}</p>
              </button>
            );
          })}
        </div>
      </div>
      <div className="w-full">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab ?? 'background'}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: PANEL_PHASE_SECONDS, ease: 'easeOut' }}
            className="w-full"
          >
            {activeTab === 'text' && (
              <>
                {compact && <MobilePosterText canvas={canvas} />}
                <RichTextPanel />
              </>
            )}
            {(activeTab === 'image' || activeTab === 'template') && (
              <>
                {compact && <MobilePosterPhotos canvas={canvas} />}
                <ImagePanel />
              </>
            )}
            {activeTab === 'slot' && <SlotPanel />}
            {activeTab === 'graphic' && (
              <GraphicPanel settingsOnly={Boolean(compact)} />
            )}
            {activeTab === 'shape' && <ShapePanel />}
            {activeTab === 'sticker' && <StickerPanel />}
            {(activeTab === 'background' || !activeTab) && (
              <BackgroundColorPanel />
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
};
