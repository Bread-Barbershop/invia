import type { ambientPreset } from './ambientPresets';

type Glyph = ReturnType<typeof ambientPreset>['glyph'];

const star =
  'M24 4 28 17 42 14 33 26 41 38 27 34 21 46 17 32 3 32 13 23 8 11 21 15Z';
const heart =
  'M24 40C19 35 6 28 6 18C6 8 19 7 24 15C29 7 42 8 42 18C42 28 29 36 24 40Z';
const sparkle =
  'M24 2C25 16 29 21 45 24C29 26 25 30 24 46C22 31 18 27 3 24C19 22 22 17 24 2Z';

function spokes(count: number, draw: (index: number) => string) {
  return Array.from(
    { length: count },
    (_, index) =>
      `<g transform="rotate(${(index * 360) / count} 24 24)">${draw(index)}</g>`
  ).join('');
}

function bloom(cherry: boolean) {
  const petals = cherry
    ? '<path d="M24 25C10 19 13 5 20 3Q24 3 24 7Q28 2 32 4C38 9 36 20 24 25Z" fill="url(#silk)" stroke="#fff" stroke-opacity=".44" stroke-width=".5"/>'
    : '<ellipse cx="24" cy="12" rx="4.1" ry="10" fill="#fff9eb" stroke="currentColor" stroke-opacity=".35" stroke-width=".65"/>';
  return (
    spokes(cherry ? 5 : 10, () => petals) +
    '<circle cx="24" cy="24" r="5.5" fill="currentColor"/><circle cx="23" cy="22" r="2.7" fill="#fff3cc" opacity=".67"/><path d="M20 25l2 1m3 0 3-2m-3-3 2 1" fill="none" stroke="#fff3cc" stroke-width=".85"/>'
  );
}

function firework() {
  return spokes(19, index => {
    const tail = 6 + (index % 4) * 2;
    return `<path d="M24 ${tail}l0 -3 M24 ${tail + 6}l.5 2" fill="none" stroke="currentColor" stroke-width="${1 + (index % 3) * 0.35}" stroke-linecap="round" opacity=".${5 + (index % 4)}"/><circle cx="24" cy="${tail + 1}" r=".7" fill="#fff3dc"/>`;
  });
}

const GLYPHS: Record<Glyph, string> = {
  petal:
    '<path d="M4 28Q6 13 32 6Q42 3 43 12L38 16Q47 17 43 25Q36 42 4 28Z" fill="url(#silk)"/><path d="M8 28Q25 29 35 14M15 29Q22 28 27 23" fill="none" stroke="#fff4f0" stroke-opacity=".5" stroke-width="1"/>',
  cherry: bloom(true),
  rose: '<path d="M6 16Q8 10 17 10Q21 5 27 10C35 8 46 15 43 24C42 34 31 34 17 42Q17 34 9 31Q2 25 6 16Z" fill="url(#silk)"/><path d="M7 15Q21 13 22 19Q27 12 39 17Q35 24 24 26Q16 26 18 38" fill="none" stroke="#fff7ee" stroke-opacity=".42" stroke-width="1.1"/><path d="M6 22Q13 25 18 36" fill="none" stroke="currentColor" stroke-opacity=".65"/>',
  daisy: bloom(false),
  leaf: '<path d="M6 40Q8 14 42 5Q47 31 19 37Z" fill="url(#silk)"/><g fill="none" stroke="#fff6db" stroke-opacity=".66" stroke-linecap="round"><path d="M4 43Q19 28 39 9" stroke-width="1.15"/><path d="M15 33 15 23M20 28 30 28M24 24 24 16M28 20 36 19" stroke-width=".72"/></g>',
  seed: '<path d="M25 22Q22 31 25 41Q25 47 29 45Q31 43 25 39" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M25 22Q14 13 6 13M25 22Q15 9 11 7M25 22Q21 7 17 4M25 22Q22 10 25 4M25 22Q29 8 32 6M25 22Q34 11 39 10M25 22Q38 17 43 13" fill="none" stroke="currentColor" stroke-opacity=".72" stroke-width=".85" stroke-linecap="round"/><circle cx="25" cy="22" r="1.7" fill="#fff5e5"/>',
  light: '<circle cx="24" cy="24" r="24" fill="url(#glow)"/>',
  firefly:
    '<circle cx="24" cy="24" r="23" fill="url(#glow)"/><circle cx="24" cy="24" r="4.3" fill="currentColor"/><circle cx="23" cy="23" r="2.2" fill="#fff4c6"/>',
  dust: '<path d="M9 23 22 7 40 20 27 41 11 34Z" fill="url(#silk)"/><path d="M14 18 22 10 28 17 22 25Z" fill="#fff7d7" opacity=".73"/>',
  sparkle: `<path d="${sparkle}" fill="url(#silk)"/><circle cx="24" cy="24" r="2.6" fill="#fff8ee"/>`,
  star: `<path d="${star}" fill="url(#silk)" stroke="currentColor" stroke-opacity=".55" stroke-linejoin="round" stroke-width=".9"/>`,
  aurora:
    '<ellipse cx="24" cy="23" rx="24" ry="15" fill="url(#glow)" transform="rotate(-21 24 24)"/><ellipse cx="27" cy="17" rx="19" ry="10" fill="url(#mist)" transform="rotate(-18 24 24)"/><path d="M1 32Q12 35 24 24T47 13Q42 12 38 20Q23 37 3 35Z" fill="url(#mist)" opacity=".48"/>',
  snowflake:
    spokes(
      6,
      () =>
        '<path d="M24 24V4M24 15l5-5m-5 5-5-5m5 10 7-5m-7 5-7-5" fill="none" stroke="currentColor" stroke-opacity=".92" stroke-width="1.65" stroke-linecap="round"/>'
    ) + '<circle cx="24" cy="24" r="3" fill="#fff"/>',
  snow: '<circle cx="24" cy="24" r="24" fill="url(#glow)"/><circle cx="23" cy="23" r="9" fill="url(#silk)"/>',
  ginkgo:
    '<path d="M23 33Q4 29 3 16Q3 12 9 11Q9 7 15 9Q17 4 23 7Q28 4 31 10Q39 8 41 14Q47 14 44 21Q38 31 25 33Z" fill="url(#silk)"/><path d="M23 43 24 32M24 31 10 16M24 31 18 12M24 31 24 10M24 31 31 12M24 31 40 18" fill="none" stroke="#fff4d5" stroke-opacity=".82" stroke-linecap="round" stroke-width=".95"/>',
  maple:
    '<path d="M24 34l-10 4 1-6L3 25l6-4-2-10 10 5 1-5 5 7 1-15 4 5 4-4 1 14 6-2-1 5 8-2-2 7-8 6 1 6Z" fill="url(#silk)"/><path d="M23 44 26 30 27 9M26 30l-14-9m14 9 13-7m-13 7-7 4m7-4 8 4" fill="none" stroke="#fff1d5" stroke-opacity=".63" stroke-linecap="round" stroke-width=".95"/>',
  rain: '<path d="M27 3 21 45" stroke="url(#rain)" stroke-width="2.2" stroke-linecap="round"/><path d="M27 12 23 39" stroke="#fff" stroke-opacity=".48" stroke-width=".5" stroke-linecap="round"/>',
  cloud:
    '<ellipse cx="19" cy="28" rx="17" ry="13" fill="url(#glow)"/><ellipse cx="23" cy="21" rx="18" ry="15" fill="url(#mist)"/><ellipse cx="32" cy="26" rx="15" ry="11" fill="url(#glow)"/>',
  paper:
    '<path d="M10 10 36 6 40 31 14 37Z" fill="url(#silk)"/><path d="M11 11 36 7 36 10 12 14Z" fill="#fff7e5" fill-opacity=".53"/>',
  foil: '<path d="M5 17 15 5 43 27 33 40Z" fill="url(#metal)"/><path d="m14 8 26 20m-29-4 23 15" fill="none" stroke="#fff7cd" stroke-opacity=".73"/>',
  ribbon:
    '<path d="M7 38C34 46 44 12 25 8C10 4 10 27 26 27C42 27 45 16 43 8" fill="none" stroke="url(#metal)" stroke-linecap="round" stroke-width="5"/><path d="M7 37C33 44 41 12 26 9C12 7 13 25 26 25C39 25 43 17 43 9" fill="none" stroke="#fff5e7" stroke-opacity=".46" stroke-width=".9"/>',
  balloon:
    '<path d="M23 31 21 35 26 35 24 31M24 35Q12 40 22 41T26 48" fill="none" stroke="currentColor" stroke-width="1" stroke-opacity=".86"/><ellipse cx="24" cy="17" rx="13.5" ry="16" fill="url(#silk)"/><ellipse cx="19" cy="10" rx="2.5" ry="4.2" fill="#fff8ef" fill-opacity=".56" transform="rotate(28 19 10)"/>',
  bubble:
    '<circle cx="24" cy="24" r="19" fill="url(#bubble)" stroke="currentColor" stroke-opacity=".78" stroke-width="1.2"/><path d="M11 20A14 14 0 0 1 19 12M31 36Q37 33 39 28" fill="none" stroke="#fffaf2" stroke-linecap="round" stroke-width="1.3"/><path d="M12 31Q17 40 26 41" fill="none" stroke="#bda4ca" stroke-opacity=".63"/>',
  firework: firework(),
  heart: `<path d="${heart}" fill="url(#silk)"/><path d="M10 20Q12 13 17 14" stroke="#fff4ed" stroke-linecap="round" stroke-opacity=".47" stroke-width="1" fill="none"/>`,
  wingHeart: `<path d="${heart}" fill="url(#silk)"/><path d="M5 24Q9 29 12 29M36 28Q41 25 45 20" stroke="currentColor" stroke-linecap="round" stroke-opacity=".56" stroke-width="1.4" fill="none"/>`,
  butterfly:
    '<path d="M24 22Q3 0 2 13Q2 24 15 26Q4 26 10 35Q16 44 24 26Q32 44 38 35Q44 26 33 26Q46 24 46 13Q45 0 24 22Z" fill="url(#silk)" stroke="currentColor" stroke-opacity=".61" stroke-width=".75"/><path d="M24 27 24 19m-1 1-4-5m6 5 4-5M13 14 20 20m15-6-7 6m-10 9-5 4m17-4 5 4" fill="none" stroke="#fff4eb" stroke-opacity=".76" stroke-linecap="round" stroke-width="1.1"/>',
  pearl:
    '<circle cx="24" cy="24" r="19" fill="url(#pearl)"/><ellipse cx="17" cy="15" rx="7" ry="3.5" transform="rotate(-38 17 15)" fill="#fffdf5" opacity=".84"/><path d="M11 33Q24 47 37 34" fill="none" stroke="#fff3e8" stroke-opacity=".58" stroke-width="1"/>',
  cotton:
    '<ellipse cx="17" cy="27" rx="17" ry="15" fill="url(#glow)"/><ellipse cx="22" cy="21" rx="15" ry="16" fill="url(#glow)"/><ellipse cx="31" cy="23" rx="17" ry="14" fill="url(#mist)"/><ellipse cx="29" cy="29" rx="18" ry="12" fill="url(#glow)"/><ellipse cx="23" cy="24" rx="15" ry="11" fill="url(#mist)" opacity=".52"/>',
  crayon: `<path d="${star}" fill="none" stroke="currentColor" stroke-opacity=".81" stroke-linejoin="round" stroke-width="2.9"/><path d="M12 22l17 11m-8-15 12 8m-16-2 6 5m-3-10 7 3" fill="none" stroke="currentColor" stroke-opacity=".52" stroke-linecap="round" stroke-width="1.15"/>`,
};

const GRADIENTS = `<defs>
  <linearGradient id="silk" x2="70%" y2="90%"><stop stop-color="#fff8ed"/><stop offset=".62" stop-color="currentColor"/><stop offset="1" stop-color="currentColor" stop-opacity=".84"/></linearGradient>
  <linearGradient id="metal" x2="65%" y2="100%"><stop stop-color="currentColor"/><stop offset=".28" stop-color="#fff4d8"/><stop offset=".47" stop-color="currentColor"/><stop offset=".68" stop-color="#fff5db"/><stop offset="1" stop-color="currentColor"/></linearGradient>
  <linearGradient id="rain" x2="0" y2="100%"><stop stop-color="currentColor" stop-opacity="0"/><stop offset="1" stop-color="currentColor"/></linearGradient>
  <radialGradient id="glow"><stop stop-color="#fff4ce" stop-opacity=".83"/><stop offset=".48" stop-color="currentColor" stop-opacity=".57"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></radialGradient>
  <radialGradient id="mist"><stop stop-color="#fffaf0"/><stop offset=".69" stop-color="currentColor" stop-opacity=".66"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></radialGradient>
  <radialGradient id="bubble" cx="38%" cy="37%" r="66%"><stop offset=".52" stop-color="#fff8f5" stop-opacity="0"/><stop offset=".86" stop-color="currentColor" stop-opacity=".4"/><stop offset="1" stop-color="#fff8f5" stop-opacity=".8"/></radialGradient>
  <radialGradient id="pearl" cx="34%" cy="26%" r="77%"><stop stop-color="#fffaf3"/><stop offset=".46" stop-color="#f1e6da"/><stop offset=".75" stop-color="currentColor"/><stop offset="1" stop-color="#fff2e9"/></radialGradient>
</defs>`;

const cache = new Map<string, string>();

export function ambientGlyph(glyph: Glyph, color: string) {
  const key = `${glyph}:${color}`;
  let image = cache.get(key);
  if (!image) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" color="${color}">${GRADIENTS}${GLYPHS[glyph]}</svg>`;
    image = `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
    if (cache.size >= 160) cache.clear();
    cache.set(key, image);
  }
  return image;
}
