import { useEffect, useState } from 'react';

import { UtilityButton } from '@/components/atoms/button';
import { LeftEditorWrapper } from '@/components/organisms/wrapper/LeftEditorWrapper';
import { useCompactEditor } from '@/features/editor/CompactEditorContext';
import { useFabricContext } from '@/widgets/mainPoster/context/FabricContext';
import { isTextboxObject } from '@/widgets/mainPoster/utils/fabricUtils';

import CharSpacing from './CharSpacing';
import FontColor from './FontColor';
import FontFamily from './FontFamily';
import FontSize from './FontSize';
import ItalicUnderline from './ItalicUnderline';
import LineHeight from './LineHeight';
import TextAlign from './TextAlign';

type activeStyle = {
  fontWeight: string | undefined;
  fontStyle: string | undefined;
  underline: boolean | undefined;
};

export const RichTextPanel = () => {
  const compact = useCompactEditor();
  const { getRichStyles, canvas } = useFabricContext();
  const rawActiveObject = canvas?.getActiveObject();
  const activeObject = isTextboxObject(rawActiveObject)
    ? rawActiveObject
    : null;

  const [activeStyles, setActiveStyles] = useState<activeStyle>({
    fontWeight: '400',
    fontStyle: 'normal',
    underline: false,
  });

  useEffect(() => {
    if (!activeObject) return;

    const handleSync = () => {
      if (!isTextboxObject(activeObject)) return;
      getRichStyles(
        activeObject,
        ['fontWeight', 'fontStyle', 'underline'],
        ([fontWeight, fontStyle, underline]) => {
          setActiveStyles(prev => ({
            ...prev,
            fontWeight,
            fontStyle,
            underline: underline === 'true',
          }));
        }
      );
    };

    activeObject.on('changed', handleSync);
    activeObject.on('selection:changed', handleSync);

    handleSync();

    return () => {
      activeObject.off('changed', handleSync);
      activeObject.off('selection:changed', handleSync);
    };
  }, [activeObject, getRichStyles]);

  if (!canvas) return null;

  return (
    <LeftEditorWrapper ariaLabel="폰트 편집" className="w-83.75 px-0 pt-1">
      <div className="w-full">
        <FontFamily />
      </div>
      <div className="flex w-full justify-between items-center">
        <FontSize />
        <FontColor />
        <ItalicUnderline
          activeStyles={activeStyles}
          setActiveStyles={setActiveStyles}
        />
        <TextAlign />
      </div>
      {activeObject && (
        <div className="flex w-full items-center gap-3">
          <UtilityButton
            size="sm"
            onClick={() => {
              activeObject.exitEditing();
              if (compact) {
                compact.open('poster');
                return;
              }
              canvas.upperCanvasEl.setAttribute('tabindex', '-1');
              canvas.upperCanvasEl.focus({ preventScroll: true });
              canvas.requestRenderAll();
            }}
          >
            위치 조정
          </UtilityButton>
          <p className="text-xs text-text-secondary">
            {compact
              ? '표지에서 문구를 끌어 옮기세요.'
              : '드래그하거나 방향키로 1px씩 옮기세요.'}
          </p>
        </div>
      )}
      <CharSpacing />
      <LineHeight />
    </LeftEditorWrapper>
  );
};
