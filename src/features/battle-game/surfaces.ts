import {
  DataTexture,
  LinearFilter,
  LinearMipmapLinearFilter,
  RepeatWrapping,
  RGBAFormat,
  SRGBColorSpace,
} from "three";

import { hash, readNoise } from "@/shared/three/noise";

const size = 128;
const sharpness = 4;

type Shade = (x: number, y: number) => number;

const speckle = (x: number, y: number, cells: number): number =>
  readNoise((x / size) * cells, (y / size) * cells, 3, cells);

const brick: Shade = (x, y) => {
  const row = Math.floor(y / 16);
  const along = x + (row % 2) * 16;
  const isJoint = y % 16 < 2 || along % 32 < 2;
  const own = hash(Math.floor(along / 32) % 4, row, 5);
  return (isJoint ? 0.95 : 0.62 + own * 0.25) + speckle(x, y, 32) * 0.12 - 0.06;
};

const plank: Shade = (x, y) => {
  const row = Math.floor(y / 21.4);
  const isGap = y % 21.4 < 1.6;
  const grain = readNoise((x / size) * 8, (y / size) * 64, 9, 64);
  return isGap ? 0.32 : 0.7 + hash(row, 2, 8) * 0.14 + grain * 0.2 - 0.08;
};

const shingle: Shade = (x, y) => {
  const row = Math.floor(y / 16);
  const along = x + (row % 2) * 8;
  const isGap = along % 16 < 1.2;
  const own = hash(Math.floor(along / 16) % 8, row, 4);
  return isGap ? 0.45 : 0.56 + (y % 16) * 0.018 + own * 0.18;
};

const grass: Shade = (x, y) =>
  0.62 + speckle(x, y, 8) * 0.18 + speckle(x, y, 32) * 0.16 + hash(x, y, 6) * 0.1;

const bark: Shade = (x, y) => 0.5 + readNoise((x / size) * 32, (y / size) * 6, 2, 32) * 0.5;

const leaf: Shade = (x, y) => 0.5 + speckle(x, y, 16) * 0.28 + speckle(x, y, 64) * 0.34;

const asphalt: Shade = (x, y) =>
  0.66 + speckle(x, y, 8) * 0.12 + speckle(x, y, 64) * 0.16 + hash(x, y, 7) * 0.1;

const sand: Shade = (x, y) => {
  const wave = Math.sin(((y + speckle(x, y, 4) * 24) / size) * Math.PI * 16);
  return 0.84 + wave * 0.05 + speckle(x, y, 32) * 0.1;
};

const water: Shade = (x, y) => {
  const wave = speckle(x, y, 8) * 0.6 + speckle(x, y, 16) * 0.4;
  return 0.66 + wave * 0.2 + (wave > 0.64 ? 0.14 : 0);
};

const plaster: Shade = (x, y) => {
  const stain = speckle(x, y, 4) * 0.5 + speckle(x, y, 8) * 0.5;
  const streak = readNoise((x / size) * 16, (y / size) * 2, 4, 16);
  return 0.78 + stain * 0.14 + streak * 0.06 + hash(x, y, 3) * 0.06;
};

const concrete: Shade = (x, y) => {
  const isJoint = x % 64 < 1.5 || y % 64 < 1.5;
  return (isJoint ? 0.5 : 0.7) + speckle(x, y, 8) * 0.18 + hash(x, y, 2) * 0.1;
};

const shades = {
  plaster,
  concrete,
  asphalt,
  brick,
  plank,
  shingle,
  grass,
  bark,
  leaf,
  sand,
  water,
} as const;

export type SurfaceName = keyof typeof shades;

export function createSurface(name: SurfaceName): DataTexture {
  const pixels = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const light = Math.min(1, Math.max(0, shades[name](x, y))) * 255;
      pixels.fill(light, (y * size + x) * 4, (y * size + x) * 4 + 3);
      pixels[(y * size + x) * 4 + 3] = 255;
    }
  }
  const texture = new DataTexture(pixels, size, size, RGBAFormat);
  texture.wrapS = RepeatWrapping;
  texture.wrapT = RepeatWrapping;
  texture.magFilter = LinearFilter;
  texture.minFilter = LinearMipmapLinearFilter;
  texture.generateMipmaps = true;
  texture.anisotropy = sharpness;
  texture.colorSpace = SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}
