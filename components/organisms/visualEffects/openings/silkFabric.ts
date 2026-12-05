import { clamp, dyeShade, makeCanvas, mix, parseHex } from './scene';

const { abs, ceil, floor, max, min, sqrt } = Math;
const columns = 18;
const maxSteps = 120;
const designWidth = 1000;
const designHeight = 1500;
const shades = [
  [30, 10, 18],
  [64, 19, 31],
  [96, 31, 48],
  [126, 48, 64],
  [154, 70, 85],
  [196, 118, 131],
  [235, 176, 182],
  [255, 227, 214],
] as const;

type Shape = (
  u: number,
  v: number
) => [x: number, y: number, z: number, occlusion?: number];
export type DrawFabric = (shape: Shape, steps: number, shadow: number) => void;
type Vertex = {
  x: number;
  y: number;
  z: number;
  u: number;
  v: number;
  occlusion: number;
  light: number;
};
type Raster = {
  left: number;
  top: number;
  width: number;
  height: number;
  stride: number;
  pixels: Uint32Array;
};

// Rasterize each triangle in strip order. Silk shading follows the local surface normal.
function rasterize(
  a: Vertex,
  b: Vertex,
  c: Vertex,
  raster: Raster,
  colors: Uint32Array,
  noise: Float32Array
) {
  const { left, top, width, height, stride, pixels } = raster;
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const ex = c.x - a.x;
  const ey = c.y - a.y;
  const area = dx * ey - dy * ex;
  if (abs(area) < 0.012) return;

  const inverse = 1 / area;
  const x0 = max(left, ceil(min(a.x, b.x, c.x)));
  const x1 = min(left + width - 1, floor(max(a.x, b.x, c.x)));
  const y0 = max(top, ceil(min(a.y, b.y, c.y)));
  const y1 = min(top + height - 1, floor(max(a.y, b.y, c.y)));
  const qStep = ey * inverse;
  const rStep = dy * inverse;
  const bu = b.u - a.u;
  const bv = b.v - a.v;
  const bl = b.light - a.light;
  const cu = c.u - a.u;
  const cv = c.v - a.v;
  const cl = c.light - a.light;

  for (let y = y0; y <= y1; y += 1) {
    let q = ((x0 - a.x) * ey - (y - a.y) * ex) * inverse;
    let r = ((y - a.y) * dx - (x0 - a.x) * dy) * inverse;
    let pixel = (y - top) * stride + x0 - left;
    for (let x = x0; x <= x1; x += 1, pixel += 1, q += qStep, r -= rStep) {
      if (min(q, r, 1 - q - r) < -0.0001) continue;
      const v = a.v + q * bv + r * cv;
      const u = a.u + q * bu + r * cu;
      let light = a.light + q * bl + r * cl;
      light +=
        noise[(floor(u * 380) + 67 * floor(v * 43)) & 4095] +
        (floor(v * 40) & 1 ? 3 : -3);
      if (abs(v) > 0.94) light += abs(v) > 0.968 ? 22 : -14;
      pixels[pixel] = colors[clamp(light | 0, 0, 255)];
    }
  }
}

export function createSilkFabric(
  context: CanvasRenderingContext2D,
  random: () => number,
  color?: string
) {
  const dyed = parseHex(color);
  const palette = shades.map(shade => dyeShade(shade, shades[4], dyed));
  const colors = new Uint32Array(256);
  const noise = new Float32Array(4096);
  for (let i = 0; i < colors.length; i += 1) {
    const value = min(6.999, (i * 7) / 255);
    const shade = floor(value);
    const [r, g, b] = palette[shade].map(
      (channel, index) =>
        mix(channel, palette[shade + 1][index], value - shade) | 0
    );
    colors[i] = 0xff000000 | (b << 16) | (g << 8) | r;
  }
  for (let i = 0; i < noise.length; i += 1) noise[i] = 20 * (random() - 0.5);

  const rows: Vertex[][] = Array.from({ length: maxSteps + 1 }, () =>
    Array.from({ length: columns + 1 }, () => ({
      x: 0,
      y: 0,
      z: 0,
      u: 0,
      v: 0,
      occlusion: 0,
      light: 0,
    }))
  );
  const surface = makeCanvas(1, 1);
  const paint = surface.getContext('2d');
  if (!paint) return () => () => undefined;

  let rate = 0;
  let image: ImageData;
  let raster: Raster;

  return function prepareFabric(deviceScale: number): DrawFabric {
    const nextRate = clamp(deviceScale, 0.33, 0.9);
    if (nextRate !== rate) {
      rate = nextRate;
      surface.width = ceil(designWidth * rate) + 4;
      surface.height = ceil(designHeight * rate) + 4;
      image = paint.createImageData(surface.width, surface.height);
      raster = {
        left: 0,
        top: 0,
        width: 0,
        height: 0,
        stride: surface.width,
        pixels: new Uint32Array(image.data.buffer),
      };
    }

    return (shape, steps, shadow) => {
      let left = Infinity;
      let right = -Infinity;
      let top = Infinity;
      let bottom = -Infinity;
      for (let i = 0; i <= steps; i += 1) {
        const u = i / steps;
        for (let j = 0; j <= columns; j += 1) {
          const v = (2 * j) / columns - 1;
          const [x, y, z, occlusion = 1] = shape(u, v);
          const point = rows[i][j];
          point.x = x * rate;
          point.y = y * rate;
          point.z = z * rate;
          point.u = u;
          point.v = v;
          point.occlusion = occlusion;
          left = min(left, point.x);
          top = min(top, point.y);
          right = max(right, point.x);
          bottom = max(bottom, point.y);
        }
      }

      raster.left = max(floor((-designWidth * rate) / 2), floor(left));
      raster.top = max(floor(-650 * rate), floor(top));
      raster.width =
        min(ceil((designWidth * rate) / 2), ceil(right)) - raster.left + 1;
      raster.height = min(ceil(850 * rate), ceil(bottom)) - raster.top + 1;
      if (raster.width <= 0 || raster.height <= 0) return;

      // Resampling the rotated strip can read just outside its bounds.
      const paddedWidth = min(raster.width + 2, surface.width);
      const paddedHeight = min(raster.height + 2, surface.height);
      for (let y = 0; y < paddedHeight; y += 1) {
        raster.pixels.fill(
          0,
          y * raster.stride,
          y * raster.stride + paddedWidth
        );
      }

      for (let i = 0; i <= steps; i += 1) {
        for (let j = 0; j <= columns; j += 1) {
          const point = rows[i][j];
          const start = rows[max(i - 1, 0)][j];
          const end = rows[min(i + 1, steps)][j];
          const from = rows[i][max(0, j - 1)];
          const to = rows[i][min(columns, j + 1)];
          const tx = end.x - start.x;
          const ty = end.y - start.y;
          const tz = end.z - start.z;
          const vx = to.x - from.x;
          const vy = to.y - from.y;
          const vz = to.z - from.z;
          let nx = ty * vz - tz * vy;
          let ny = tz * vx - tx * vz;
          let nz = tx * vy - ty * vx;
          const length =
            (sqrt(nx * nx + ny * ny + nz * nz) || 1) * (nz < 0 ? -1 : 1);
          nx /= length;
          ny /= length;
          nz /= length;
          const diffuse = max(0, -0.55 * nx - 0.5 * ny + 0.67 * nz);
          const specular = max(0, -0.321 * nx - 0.273 * ny + 0.906 * nz);
          const bounce = max(0, 0.58 * nx + 0.12 * ny + 0.8 * nz);
          point.light =
            (18 + 75 * diffuse + 124 * specular ** 17 + 63 * bounce ** 16) *
            point.occlusion;
          if (i && j) {
            const a = rows[i - 1][j - 1];
            const b = rows[i - 1][j];
            const d = rows[i][j - 1];
            rasterize(a, b, point, raster, colors, noise);
            rasterize(a, point, d, raster, colors, noise);
          }
        }
      }

      const { width, height } = raster;
      paint.putImageData(image, 0, 0, 0, 0, paddedWidth, paddedHeight);
      context.save();
      context.shadowColor = 'rgba(50, 19, 23, .39)';
      context.shadowBlur = shadow * deviceScale;
      context.shadowOffsetY = shadow * deviceScale * 0.56;
      context.shadowOffsetX = shadow * deviceScale * 0.33;
      context.drawImage(
        surface,
        0,
        0,
        width,
        height,
        raster.left / rate,
        raster.top / rate,
        width / rate,
        height / rate
      );
      context.restore();
    };
  };
}
