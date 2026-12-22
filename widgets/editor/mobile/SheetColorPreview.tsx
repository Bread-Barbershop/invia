import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';

import { ColorPreviewContext } from '@/components/molecules/color-picker/ColorPreviewContext';
import type { ColorPickerChange } from '@/components/molecules/color-picker/components/colorPicker.types';

import styles from './mobileEditor.module.css';

// 팔레트를 움직일 때 편집기 전체를 다시 렌더링하지 않도록 견본 상태를 여기서 관리한다.
export function SheetColorPreview({
  enabled,
  children,
}: {
  enabled: boolean;
  children: ReactNode;
}) {
  const [color, setColor] = useState<ColorPickerChange | null>(null);
  const [visible, setVisible] = useState(false);
  const marker = useRef<HTMLDivElement>(null);
  const timeout = useRef<number | undefined>(undefined);

  const preview = useMemo(() => {
    function hide() {
      window.clearTimeout(timeout.current);
      setVisible(false);
    }
    function release() {
      window.clearTimeout(timeout.current);
      timeout.current = window.setTimeout(hide, 450);
    }
    return {
      pointAt(x: number, y: number) {
        marker.current?.style.setProperty('translate', x + 'px ' + y + 'px');
      },
      show(next: ColorPickerChange, dragging: boolean) {
        window.clearTimeout(timeout.current);
        setColor(next);
        setVisible(true);
        if (!dragging) release();
      },
      release,
      hide,
    };
  }, []);

  useEffect(() => () => window.clearTimeout(timeout.current), []);

  return (
    <ColorPreviewContext.Provider value={enabled ? preview : null}>
      {children}
      {enabled && (
        <div
          aria-hidden="true"
          ref={marker}
          className={styles.colorMarker}
          style={{ backgroundColor: color?.hex }}
        />
      )}
      {enabled && color && (
        <div
          className={styles.colorChip}
          data-visible={visible}
          aria-hidden="true"
        >
          <span style={{ backgroundColor: color.hex }} />
          {color.hex}
          {color.hsva.a < 1 && (
            <small>투명도 {Math.round((1 - color.hsva.a) * 100)}%</small>
          )}
        </div>
      )}
    </ColorPreviewContext.Provider>
  );
}
