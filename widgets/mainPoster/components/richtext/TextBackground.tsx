import { Canvas, Pattern, util } from 'fabric';
import { Image } from 'lucide-react';
import { ChangeEvent, useCallback, useEffect, useState } from 'react';

import { useFabricContext } from '../../context/FabricContext';
import { useImageUploadPreparation } from '../../hooks/useImageUploadPreparation';
import { ImageUploadStatus } from '../image/ImageUploadStatus';

interface Props {
  canvas: Canvas | null;
  applyRichStyle: (styleObj: object, canvas: Canvas) => void;
}

function TextBackground({ canvas, applyRichStyle }: Props) {
  const [patternUrl, setPatternUrl] = useState<string>();
  const { setPatternOffset } = useFabricContext();
  const { preparing, error, prepare } = useImageUploadPreparation({
    maxDimension: 1024,
    quality: 0.82,
  });
  const [offsets, setOffsets] = useState({ x: 0, y: 0 });

  useEffect(() => {
    if (!canvas) return;

    const syncOffsets = () => {
      const activeObject = canvas.getActiveObject();
      if (activeObject && activeObject.fill instanceof Pattern) {
        setOffsets({
          x: activeObject.fill.offsetX || 0,
          y: activeObject.fill.offsetY || 0,
        });
      } else {
        setOffsets({ x: 0, y: 0 });
      }
    };

    canvas.on('selection:created', syncOffsets);
    canvas.on('selection:updated', syncOffsets);
    canvas.on('selection:cleared', () => setOffsets({ x: 0, y: 0 }));

    syncOffsets();

    return () => {
      canvas.off('selection:created', syncOffsets);
      canvas.off('selection:updated', syncOffsets);
      canvas.off('selection:cleared', syncOffsets);
    };
  }, [canvas]);

  const handleOffsetChange = (axis: 'x' | 'y', value: number) => {
    if (!canvas) return;
    const newOffsets = { ...offsets, [axis]: value };
    setOffsets(newOffsets);
    setPatternOffset(canvas, newOffsets.x, newOffsets.y);
  };

  const applyPattern = useCallback(
    async (url: string) => {
      if (!canvas) return;
      try {
        const img = await util.loadImage(url);

        const pattern = new Pattern({
          source: img,
          repeat: 'repeat',
        });

        applyRichStyle({ fill: pattern }, canvas);
      } catch (err) {
        console.error('패턴 이미지 불러오기 실패:', err);
      }
    },
    [canvas, applyRichStyle]
  );

  useEffect(() => {
    if (patternUrl) {
      applyPattern(patternUrl);
    }
  }, [patternUrl, applyPattern]);

  const handlePatternChange = (url: string) => {
    setPatternUrl(url);
  };

  const handlePatternFileChange = async (
    event: ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    // 같은 파일을 다시 골라도 적용되도록 입력값을 비운다.
    event.target.value = '';
    if (!file) return;

    // 원본 파일을 blob: URL로 바로 쓰면 압축 없이 수 MB가 캔버스에 들어가고,
    // 저장된 JSON에 blob: 주소가 남아 다시 열었을 때 질감이 사라진다.
    // → 적정 크기 data URL로 바꿔 저장·공유 후에도 유지되게 한다.
    const prepared = await prepare(file);
    if (!prepared) return;

    handlePatternChange(prepared.dataUrl);
  };
  return (
    <div className="relative flex flex-col gap-4 p-4 bg-bg-secondary rounded-md">
      <div className="flex items-center gap-2">
        <label htmlFor="pattern-upload" className="group cursor-pointer">
          <div className="w-10 h-10 flex justify-center items-center bg-bg-base text-text-primary group-hover:bg-btn-hover group-active:bg-btn-pressed rounded-md border border-border-base transition-colors">
            {/* eslint-disable-next-line jsx-a11y/alt-text */}
            <Image size={20} className="text-text-primary" />
          </div>
          <input
            id="pattern-upload"
            type="file"
            accept="image/*"
            className="hidden"
            disabled={preparing}
            onChange={handlePatternFileChange}
          />
        </label>
      </div>
      <ImageUploadStatus preparing={preparing} error={error} />

      <div className=" flex flex-col gap-3">
        <div className="flex flex-col gap-1">
          <div className="flex justify-between text-xs text-text-tertiary">
            <span>가로</span>
            <span>{offsets.x}px</span>
          </div>
          <input
            type="range"
            min="-500"
            max="500"
            value={offsets.x}
            onChange={e => handleOffsetChange('x', parseInt(e.target.value))}
            className="w-full h-1.5 bg-bg-base rounded-lg appearance-none cursor-pointer accent-btn-primary"
          />
        </div>

        <div className="flex flex-col gap-1">
          <div className="flex justify-between text-xs text-text-tertiary">
            <span>세로</span>
            <span>{offsets.y}px</span>
          </div>
          <input
            type="range"
            min="-500"
            max="500"
            value={offsets.y}
            onChange={e => handleOffsetChange('y', parseInt(e.target.value))}
            className="w-full h-1.5 bg-bg-base rounded-lg appearance-none cursor-pointer accent-btn-primary"
          />
        </div>
      </div>
    </div>
  );
}
export default TextBackground;
