import type { SVGProps } from 'react';

type Props = Omit<SVGProps<SVGSVGElement>, 'viewBox' | 'children'>;

const hidden = { 'aria-hidden': true, focusable: false } as const;
/** 서버와 브라우저의 소수점 계산 차이로 그림이 어긋나지 않게 자른다. */
const round = (value: number) => Math.round(value * 10) / 10;

const STAR = 'M0-5Q.7-.7 5 0Q.7.7 0 5Q-.7.7-5 0Q-.7-.7 0-5Z';
const SPARKLES = [
  [22, 18, 0.7],
  [150, 22, 0.75],
  [196, 58, 0.5],
  [226, 20, 0.85],
  [292, 96, 0.8],
];
const DOTS = [
  [8, 66],
  [62, 14],
  [104, 20],
  [172, 40],
  [168, 76],
  [246, 104],
  [210, 98],
  [238, 74],
  [306, 30],
  [296, 62],
];

/** 초승달과 흩어진 별. 색은 currentColor를 따른다. */
export function NightSky(props: Props) {
  return (
    <svg viewBox="0 0 320 120" fill="currentColor" {...hidden} {...props}>
      <path d="M276 17a25 25 0 1 0 15 37a22 22 0 0 1-15-37Z" />
      {SPARKLES.map(([x, y, scale]) => (
        <path
          key={x}
          d={STAR}
          transform={`translate(${x} ${y}) scale(${scale})`}
        />
      ))}
      <g opacity=".6">
        {DOTS.map(([x, y]) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r=".9" />
        ))}
      </g>
    </svg>
  );
}

function Petals({
  count,
  rx,
  ry,
  offset,
  fill,
}: {
  count: number;
  rx: number;
  ry: number;
  offset: number;
  fill: string;
}) {
  return Array.from({ length: count }, (_, index) => (
    <ellipse
      key={index}
      cy={-offset}
      rx={rx}
      ry={ry}
      fill={fill}
      transform={`rotate(${round((360 / count) * index)})`}
    />
  ));
}

type Bloom = 'cosmos' | 'daisy' | 'lavender' | 'poppy' | 'bud';

function BloomShape({ kind }: { kind: Bloom }) {
  switch (kind) {
    case 'cosmos':
      return (
        <>
          <Petals count={8} rx={3.3} ry={6.4} offset={6.6} fill="#e8a5a6" />
          <circle r="2.7" fill="#d9a441" />
        </>
      );
    case 'daisy':
      return (
        <>
          <Petals count={11} rx={1.7} ry={5} offset={5.8} fill="#f3d27a" />
          <circle r="2.8" fill="#b9793a" />
        </>
      );
    case 'poppy':
      return (
        <>
          <path
            d="M-9-3Q-8-12 0-10Q8-12 9-3Q6 5 0 5Q-6 5-9-3Z"
            fill="#dd7d62"
          />
          <path d="M-5-1Q0-7 5-1Q3 4 0 4Q-3 4-5-1Z" fill="#c2604a" />
        </>
      );
    case 'lavender':
      return [0, 1, 2, 3, 4, 5].map(row => (
        <g key={row} fill={row % 2 ? '#a08fc6' : '#8c7ab8'}>
          <ellipse
            cx="-2.4"
            cy={row * 4 - 8}
            rx="2.5"
            ry="1.9"
            transform={`rotate(28 -2.4 ${row * 4 - 8})`}
          />
          <ellipse
            cx="2.4"
            cy={row * 4 - 8}
            rx="2.5"
            ry="1.9"
            transform={`rotate(-28 2.4 ${row * 4 - 8})`}
          />
        </g>
      ));
    case 'bud':
      return <ellipse cy="-3" rx="2.4" ry="4" fill="#e8a5a6" />;
  }
}

/** [뿌리 x, 키, 기울기, 꽃] */
const STEMS: [number, number, number, Bloom][] = [
  [16, 50, -5, 'lavender'],
  [34, 74, 4, 'cosmos'],
  [52, 38, 6, 'daisy'],
  [68, 58, -4, 'bud'],
  [84, 46, 5, 'poppy'],
  [104, 30, -4, 'daisy'],
  [122, 42, 3, 'lavender'],
  [150, 26, -5, 'bud'],
  [176, 32, 4, 'daisy'],
  [206, 24, -3, 'cosmos'],
  [234, 34, 5, 'lavender'],
  [258, 28, -4, 'daisy'],
  [280, 46, 4, 'cosmos'],
  [300, 38, -5, 'bud'],
  [318, 60, 5, 'poppy'],
  [338, 44, -5, 'daisy'],
  [356, 78, -4, 'lavender'],
  [374, 58, 5, 'cosmos'],
  [390, 36, 3, 'daisy'],
];

/** 바닥에서 자라는 들꽃. 가운데가 낮아 글자 아래에 둘 수 있다. */
export function Meadow(props: Props) {
  return (
    <svg viewBox="0 0 400 100" {...hidden} {...props}>
      <g fill="none" stroke="#7f9068" strokeWidth="1.3" strokeLinecap="round">
        {STEMS.map(([x, height, lean]) => (
          <path
            key={x}
            d={`M${x} 101Q${x - lean} ${101 - height / 2} ${x + lean} ${100 - height}`}
          />
        ))}
      </g>
      <g fill="#93a37b">
        {STEMS.map(([x, height], index) => (
          <path
            key={x}
            d="M0 0Q4-9 12-9Q10-1 0 0Z"
            transform={`translate(${x} ${round(100 - height * 0.36)}) scale(${index % 2 ? 1 : -1} 1)`}
          />
        ))}
        {Array.from({ length: 34 }, (_, index) => {
          const x = index * 12 + 2;
          const top = 91 - ((index * 7) % 13);
          return (
            <path
              key={`grass-${x}`}
              d={`M${x} 101Q${x} ${top + 7} ${x + (index % 3 ? 5 : -4)} ${top}Q${x + 4} ${top + 8} ${x + 3.5} 101Z`}
              opacity=".75"
            />
          );
        })}
      </g>
      {STEMS.map(([x, height, lean, kind]) => (
        <g key={x} transform={`translate(${x + lean} ${100 - height})`}>
          <BloomShape kind={kind} />
        </g>
      ))}
    </svg>
  );
}

/** 숫자 뒤에 놓는 꽃 한 송이 */
export function FlowerMark(props: Props) {
  return (
    <svg viewBox="-20 -20 40 40" {...hidden} {...props}>
      <Petals count={8} rx={6.2} ry={8.4} offset={10.4} fill="currentColor" />
      <circle r="10" fill="currentColor" />
    </svg>
  );
}

/** 펜으로 그린 하트 */
export function HeartMark(props: Props) {
  return (
    <svg
      viewBox="0 0 40 38"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...hidden}
      {...props}
    >
      <path d="M20.6 10.2C17.4 2.4 5 2.2 3.4 12.4C2 21.6 12 28.6 20.4 35.6C27.8 28.8 38 21 36.8 11.6C35.6 2.8 23.4 2 19.6 11.4" />
    </svg>
  );
}

/** 꽃 우표와 소인. 우표 가장자리는 --ornament-paper 색으로 뚫는다. */
export function PostageStamp(props: Props) {
  return (
    <svg viewBox="0 0 96 66" {...hidden} {...props}>
      <rect x="46" y="4" width="46" height="56" fill="#c98a80" />
      <rect
        x="46"
        y="4"
        width="46"
        height="56"
        fill="none"
        stroke="var(--ornament-paper, #fff)"
        strokeWidth="4.4"
        strokeLinecap="round"
        strokeDasharray="0 6.38"
      />
      <rect x="52" y="10" width="34" height="44" fill="#fbeee6" />
      <g transform="translate(69 27)">
        <path
          d="M0 4Q-2 14 1 24"
          fill="none"
          stroke="#7f9068"
          strokeWidth="1.5"
        />
        <path d="M0 16q6-7 11-5q-3 6-11 5Z" fill="#93a37b" />
        <BloomShape kind="cosmos" />
      </g>
      <g fill="none" stroke="currentColor" strokeWidth="1.1" opacity=".5">
        <circle cx="32" cy="36" r="17" />
        <circle cx="32" cy="36" r="12" />
        <path d="M2 27q5-4 10 0t10 0t10 0t10 0t10 0t10 0M2 36q5-4 10 0t10 0t10 0t10 0t10 0t10 0M2 45q5-4 10 0t10 0t10 0t10 0t10 0t10 0" />
      </g>
    </svg>
  );
}

const DIPPER = [
  [70, 40],
  [106, 27],
  [138, 36],
  [168, 50],
  [176, 80],
  [232, 82],
  [240, 48],
];
const CASSIOPEIA = [
  [104, 18],
  [130, 38],
  [158, 22],
  [188, 40],
  [216, 16],
];
const DIPPER_DOTS = [
  [24, 62],
  [40, 22],
  [96, 70],
  [140, 12],
  [206, 26],
  [204, 62],
  [276, 30],
  [296, 70],
  [130, 88],
];
const CASSIOPEIA_DOTS = [
  [46, 30],
  [78, 10],
  [248, 42],
  [280, 14],
];

/** 선으로 이은 별자리. 색은 currentColor를 따른다. */
export function Constellation({
  kind,
  ...props
}: Props & { kind: 'dipper' | 'cassiopeia' }) {
  const isDipper = kind === 'dipper';
  const stars = isDipper ? DIPPER : CASSIOPEIA;
  const path = `M${stars.map(point => point.join(' ')).join('L')}`;
  return (
    <svg
      viewBox={isDipper ? '0 0 320 100' : '0 0 320 56'}
      fill="currentColor"
      {...hidden}
      {...props}
    >
      <path
        d={isDipper ? `${path}L${DIPPER[3].join(' ')}` : path}
        fill="none"
        stroke="currentColor"
        strokeWidth=".7"
        opacity=".55"
      />
      {stars.map(([x, y], index) => (
        <path
          key={x}
          d={STAR}
          transform={`translate(${x} ${y}) scale(${index % 3 ? 0.85 : 1.25})`}
        />
      ))}
      <g opacity=".55">
        {(isDipper ? DIPPER_DOTS : CASSIOPEIA_DOTS).map(([x, y]) => (
          <circle key={x} cx={x} cy={y} r=".9" />
        ))}
      </g>
    </svg>
  );
}

/** [x, y, 크기, 꽃] 뒤에 있는 꽃부터 */
const BOUQUET: [number, number, number, Bloom][] = [
  [58, 26, 1, 'lavender'],
  [142, 24, 1, 'lavender'],
  [44, 48, 1.1, 'bud'],
  [157, 50, 1.1, 'bud'],
  [82, 20, 1, 'daisy'],
  [120, 18, 0.9, 'cosmos'],
  [64, 54, 1.05, 'cosmos'],
  [138, 52, 1.05, 'daisy'],
  [118, 64, 0.95, 'cosmos'],
  [84, 66, 0.95, 'daisy'],
  [100, 42, 1.35, 'poppy'],
];

/** 리본으로 묶은 들꽃 한 다발 */
export function Bouquet(props: Props) {
  return (
    <svg viewBox="0 0 200 142" {...hidden} {...props}>
      <g fill="none" stroke="#7f9068" strokeWidth="1.4" strokeLinecap="round">
        {BOUQUET.map(([x, y], index) => (
          <path
            key={x}
            d={`M${x} ${y}Q${round(100 + (x - 100) * 0.45)} ${round(y + (102 - y) * 0.6)} 100 102L${round(100 - (x - 100) * 0.34)} ${132 + ((index * 5) % 9)}`}
          />
        ))}
      </g>
      <g fill="#93a37b">
        {[
          [74, 76, -62],
          [126, 76, 62],
          [60, 70, -48],
          [140, 70, 48],
          [90, 84, -24],
          [111, 84, 24],
        ].map(([x, y, angle]) => (
          <path
            key={x}
            d="M0 10C-6 2-5-9 0-15C5-9 6 2 0 10Z"
            transform={`translate(${x} ${y}) rotate(${angle})`}
          />
        ))}
      </g>
      {BOUQUET.map(([x, y, scale, kind]) => (
        <g key={x} transform={`translate(${x} ${y}) scale(${scale})`}>
          <BloomShape kind={kind} />
        </g>
      ))}
      <g fill="#d79a92">
        <path d="M99 104C84 90 74 94 76 103C77 111 88 111 99 104Z" />
        <path d="M101 104C116 90 126 94 124 103C123 111 112 111 101 104Z" />
        <path d="M98 105Q92 118 84 125L91 126L94 130Q100 118 102 106Z" />
        <path d="M102 105Q108 118 117 123L110 125L108 130Q101 118 99 106Z" />
      </g>
      <rect x="95" y="99" width="10" height="9" rx="3" fill="#c27f77" />
    </svg>
  );
}

/** 잉크로 찍은 둥근 꽃 도장. 색은 currentColor를 따른다. */
export function FlowerSeal(props: Props) {
  return (
    <svg
      viewBox="-32 -32 64 64"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...hidden}
      {...props}
    >
      <circle r="29" strokeWidth="2" />
      <circle r="25.5" strokeWidth=".8" strokeDasharray="1.4 2.6" />
      <g strokeWidth="1.3">
        {Array.from({ length: 6 }, (_, index) => (
          <path
            key={index}
            d="M0-3.4C-7.6-8-6.4-17 0-16.4C6.4-17 7.6-8 0-3.4M0-7.4V-11.6"
            transform={`translate(0 -3) rotate(${index * 60})`}
          />
        ))}
        <path d="M0 14V22M0 20Q6 14 11 16.6Q7 22 0 21.4M0 20Q-6 14-11 16.6Q-7 22 0 21.4" />
      </g>
      <circle cy="-3" r="2.6" fill="currentColor" stroke="none" />
    </svg>
  );
}

const OLIVE_LEAVES = Array.from({ length: 11 }, (_, index) => {
  const t = 0.04 + index * 0.042;
  const x = (1 - t) ** 2 * 8 + 2 * (1 - t) * t * 120 + t * t * 232;
  const y = (1 - t) ** 2 * 12 + 2 * (1 - t) * t * 62 + t * t * 12;
  const slope = Math.atan2(50 - 100 * t, 112) * (180 / Math.PI);
  return { x: round(x), y: round(y), angle: Math.round(slope) + 180 };
});

/** 가운데에서 만나는 두 올리브 가지 */
export function OliveGarland(props: Props) {
  const branch = (
    <>
      {OLIVE_LEAVES.map(({ x, y, angle }) => (
        <g key={x} transform={`translate(${x} ${y})`}>
          <path
            d="M0 0C5-5 13-5 18 0C13 4 5 4 0 0Z"
            fill="#7e8b61"
            transform={`rotate(${angle - 34})`}
          />
          <path
            d="M0 0C4-4 11-4 15 0C11 4 4 4 0 0Z"
            fill="#a0ab82"
            transform={`rotate(${angle + 36})`}
          />
        </g>
      ))}
      {[OLIVE_LEAVES[3], OLIVE_LEAVES[7]].map(({ x, y }) => (
        <ellipse key={x} cx={x} cy={y + 8} rx="2.8" ry="3.8" fill="#5b6142" />
      ))}
    </>
  );
  return (
    <svg viewBox="0 0 240 54" {...hidden} {...props}>
      <path
        d="M8 12Q120 62 232 12"
        fill="none"
        stroke="#7e8b61"
        strokeWidth="1.2"
      />
      {branch}
      <g transform="translate(240 0) scale(-1 1)">{branch}</g>
    </svg>
  );
}
