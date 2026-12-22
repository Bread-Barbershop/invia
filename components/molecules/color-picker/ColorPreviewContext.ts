import { createContext } from 'react';

import type { ColorPickerChange } from './components/colorPicker.types';

export const ColorPreviewContext = createContext<{
  pointAt: (x: number, y: number) => void;
  show: (color: ColorPickerChange, dragging: boolean) => void;
  release: () => void;
  hide: () => void;
} | null>(null);
