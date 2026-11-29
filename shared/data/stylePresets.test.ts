import { BACKGROUND_TEXTURE_OPTIONS } from '@/shared/data/backgroundTextures';
import { FONT_REGISTRY_MAP, getFontWeights } from '@/shared/fonts/fontRegistry';

import {
  matchesStylePreset,
  resolveStylePresetData,
  STYLE_PRESETS,
  type StylePresetText,
} from './stylePresets';

const HEX_COLOR = /^#[0-9A-Fa-f]{6}$/;

const linearize = (channel: number) => {
  const value = channel / 255;
  return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
};

const luminance = (hex: string) => {
  const digits = hex.replace('#', '');
  const [r, g, b] = [0, 2, 4].map(index =>
    Number.parseInt(digits.slice(index, index + 2), 16)
  );
  return 0.2126 * linearize(r) + 0.7152 * linearize(g) + 0.0722 * linearize(b);
};

const contrastRatio = (a: string, b: string) => {
  const [high, low] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (high + 0.05) / (low + 0.05);
};

const expectTextContrast = (
  text: StylePresetText,
  backgroundColor: string,
  minimum: number
) => {
  expect(contrastRatio(text.color, backgroundColor)).toBeGreaterThanOrEqual(
    minimum
  );
};

describe('분위기 프리셋 데이터', () => {
  it('id와 이름이 서로 겹치지 않는다', () => {
    const ids = STYLE_PRESETS.map(preset => preset.id);
    const labels = STYLE_PRESETS.map(preset => preset.label);

    expect(new Set(ids).size).toBe(STYLE_PRESETS.length);
    expect(new Set(labels).size).toBe(STYLE_PRESETS.length);
  });

  it('안내 문구와 색상 형식이 모두 채워져 있다', () => {
    STYLE_PRESETS.forEach(preset => {
      expect(preset.label.trim()).not.toBe('');
      expect(preset.description.trim()).not.toBe('');
      expect(preset.backgroundColor).toMatch(HEX_COLOR);
      expect(preset.titleData.color).toMatch(HEX_COLOR);
      expect(preset.bodyData.color).toMatch(HEX_COLOR);
    });
  });

  it('글꼴과 굵기가 저장소에 실제로 등록된 값만 쓴다', () => {
    STYLE_PRESETS.forEach(preset => {
      [preset.titleData, preset.bodyData].forEach(text => {
        expect(FONT_REGISTRY_MAP.has(text.font)).toBe(true);
        expect(getFontWeights(text.font)).toContain(text.fontWeight);
      });
    });
  });

  it('배경 질감은 편집기 질감 목록에 있는 것만 쓴다', () => {
    const materials = BACKGROUND_TEXTURE_OPTIONS.map(option => option.id);

    STYLE_PRESETS.forEach(preset => {
      expect(materials).toContain(preset.backgroundTexture.material);
      expect(preset.backgroundTexture.strength).toBeGreaterThanOrEqual(0);
      expect(preset.backgroundTexture.strength).toBeLessThanOrEqual(100);
    });
  });

  it('배경과 글자색 대비가 읽기 좋은 수준을 넘는다', () => {
    STYLE_PRESETS.forEach(preset => {
      // 제목은 큰 글자(3:1), 본문은 일반 글자(4.5:1) 기준
      expectTextContrast(preset.titleData, preset.backgroundColor, 3);
      expectTextContrast(preset.bodyData, preset.backgroundColor, 4.5);
    });
  });

  it('적용한 상태는 그 프리셋과 같은 상태로 판정된다', () => {
    STYLE_PRESETS.forEach(preset => {
      const { titleData, bodyData } = resolveStylePresetData(preset);

      expect(titleData.isDefault).toBe(false);
      expect(bodyData.isDefault).toBe(false);
      expect(
        matchesStylePreset(
          {
            titleData,
            bodyData,
            backgroundColor: preset.backgroundColor,
            backgroundTexture: preset.backgroundTexture,
            sectionStyle: preset.sectionStyle,
          },
          preset
        )
      ).toBe(true);
    });
  });

  it('글꼴이 다르면 같은 프리셋으로 보지 않는다', () => {
    const preset = STYLE_PRESETS[0];
    const { titleData, bodyData } = resolveStylePresetData(preset);

    expect(
      matchesStylePreset(
        {
          titleData: { ...titleData, font: 'Pretendard' },
          bodyData,
          backgroundColor: preset.backgroundColor,
          backgroundTexture: preset.backgroundTexture,
          sectionStyle: preset.sectionStyle,
        },
        preset
      )
    ).toBe(false);
  });
});
