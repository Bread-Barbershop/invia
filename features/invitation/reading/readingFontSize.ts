export function readingFontSize(size: string, floor: number) {
  const pixels = /^([\d.]+)px$/.exec(size)?.[1];
  return `${Math.max(floor, pixels ? Math.round(Number(pixels) * 1.2) : floor)}px`;
}
