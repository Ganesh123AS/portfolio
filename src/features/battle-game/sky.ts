import {
  DataTexture,
  EquirectangularReflectionMapping,
  LinearFilter,
  RepeatWrapping,
  RGBAFormat,
  SRGBColorSpace,
  Color,
} from "three";

import { fieldColors } from "@/shared/theme";
import { readNoise } from "@/shared/three/noise";

const width = 1024;
const height = 512;
const clearBelow = 0.06;

function readCloud(around: number, up: number): number {
  const stretch = 1 / (up + 0.25);
  const puff =
    readNoise(around * 12, stretch * 5, 3, 12) * 0.55 +
    readNoise(around * 24, stretch * 11, 7, 24) * 0.3 +
    readNoise(around * 64, stretch * 26, 5, 64) * 0.15;
  const fade = Math.min(1, Math.max(0, (up - clearBelow) * 5));
  return Math.min(1, Math.max(0, (puff - 0.5) * 4)) * fade;
}

export function createSky(): DataTexture {
  const pixels = new Uint8Array(width * height * 4);
  const [horizon, zenith] = [new Color(fieldColors.sky), new Color(fieldColors.skyTop)];
  const [ground, cloud] = [new Color(fieldColors.stone), new Color(fieldColors.cloud)];
  const shade = new Color();
  for (let y = 0; y < height; y += 1) {
    const up = (y / (height - 1)) * 2 - 1;
    for (let x = 0; x < width; x += 1) {
      shade.copy(horizon);
      if (up < 0) shade.lerp(ground, Math.min(1, -up * 8));
      else
        shade.lerp(zenith, Math.sqrt(up) * up ** 0.2).lerp(cloud, readCloud(x / width, up) * 0.8);
      const { r, g, b } = shade.getRGB({ r: 0, g: 0, b: 0 }, SRGBColorSpace);
      pixels.set([r * 255, g * 255, b * 255, 255], (y * width + x) * 4);
    }
  }
  const texture = new DataTexture(pixels, width, height, RGBAFormat);
  texture.mapping = EquirectangularReflectionMapping;
  texture.wrapS = RepeatWrapping;
  texture.magFilter = LinearFilter;
  texture.minFilter = LinearFilter;
  texture.colorSpace = SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}
