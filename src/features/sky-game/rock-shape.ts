import {
  BufferAttribute,
  type BufferGeometry,
  DataTexture,
  IcosahedronGeometry,
  LinearFilter,
  LinearMipmapLinearFilter,
  RedFormat,
  RepeatWrapping,
  Vector3,
} from "three";

const detail = 9;
const cutCount = 15;
const nudge = 0.03;
const grainSize = 128;

function hash(x: number, y: number, z: number): number {
  let mixed = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647);
  mixed = Math.imul(mixed ^ (mixed >>> 13), 1274126177);
  return ((mixed ^ (mixed >>> 16)) >>> 0) / 4294967295;
}

const ease = (value: number): number => value * value * (3 - 2 * value);
const mix = (from: number, to: number, share: number): number => from + (to - from) * share;

function readNoise(x: number, y: number, z: number, wrap = 0): number {
  const [left, low, near] = [Math.floor(x), Math.floor(y), Math.floor(z)];
  const [shareX, shareY, shareZ] = [ease(x - left), ease(y - low), ease(z - near)];
  const fold = (cell: number): number => (wrap === 0 ? cell : cell % wrap);
  const row = (up: number, far: number): number =>
    mix(
      hash(fold(left), fold(low + up), near + far),
      hash(fold(left + 1), fold(low + up), near + far),
      shareX,
    );
  return mix(mix(row(0, 0), row(1, 0), shareY), mix(row(0, 1), row(1, 1), shareY), shareZ);
}

const cuts = Array.from({ length: cutCount }, (_, index) => {
  const height = 1 - (2 * (index + 0.5)) / cutCount;
  const angle = index * 2.4 + hash(index, 7, 1) * 0.9;
  const width = Math.sqrt(1 - height * height);
  return {
    x: Math.cos(angle) * width,
    y: height,
    z: Math.sin(angle) * width,
    depth: 0.68 + hash(index, 3, 5) * 0.27,
  };
});

function readRadius({ x, y, z }: Vector3): number {
  let radius = 1.06;
  for (const cut of cuts) {
    const facing = x * cut.x + y * cut.y + z * cut.z;
    if (facing > 0.05) radius = Math.min(radius, cut.depth / facing);
  }
  const dents = readNoise(x * 2.4 + 9, y * 2.4 + 9, z * 2.4 + 9) - 0.5;
  const chips = readNoise(x * 6 + 20, y * 6 + 20, z * 6 + 20) - 0.5;
  return radius + dents * 0.2 + chips * 0.07;
}

export function createRockGeometry(): BufferGeometry {
  const geometry = new IcosahedronGeometry(1, detail);
  const position = geometry.getAttribute("position");
  const normals = new Float32Array(position.count * 3);
  const colors = new Float32Array(position.count * 3);
  const direction = new Vector3();
  const sideways = new Vector3();
  const upwards = new Vector3();
  const normal = new Vector3();
  const place = (target: Vector3): Vector3 => {
    target.normalize();
    return target.multiplyScalar(readRadius(target));
  };

  for (let index = 0; index < position.count; index += 1) {
    direction.fromBufferAttribute(position, index).normalize();
    sideways.set(-direction.z, 0, direction.x);
    if (sideways.lengthSq() < 0.001) sideways.set(1, 0, 0);
    sideways.normalize();
    upwards.crossVectors(direction, sideways).multiplyScalar(nudge).add(direction);
    sideways.multiplyScalar(nudge).add(direction);
    place(direction);
    place(sideways).sub(direction);
    place(upwards).sub(direction);
    normal.crossVectors(sideways, upwards).normalize();
    if (normal.dot(direction) < 0) normal.negate();
    position.setXYZ(index, direction.x, direction.y, direction.z);
    normal.toArray(normals, index * 3);

    const stain = readNoise(direction.x * 3.5 + 40, direction.y * 3.5 + 40, direction.z * 3.5 + 40);
    const depth = Math.min(1, Math.max(0, (direction.length() - 0.62) / 0.42));
    colors.fill(0.32 + depth * 0.4 + stain * 0.28, index * 3, index * 3 + 3);
  }

  geometry.setAttribute("normal", new BufferAttribute(normals, 3));
  geometry.setAttribute("color", new BufferAttribute(colors, 3));
  return geometry;
}

export function createGrain(): DataTexture {
  const pixels = new Uint8Array(grainSize * grainSize);
  for (let index = 0; index < pixels.length; index += 1) {
    const x = (index % grainSize) / grainSize;
    const y = Math.floor(index / grainSize) / grainSize;
    const grain =
      readNoise(x * 8, y * 8, 1, 8) * 0.45 +
      readNoise(x * 24, y * 24, 2, 24) * 0.33 +
      readNoise(x * 64, y * 64, 3, 64) * 0.22;
    pixels[index] = grain * 255;
  }
  const texture = new DataTexture(pixels, grainSize, grainSize, RedFormat);
  texture.wrapS = RepeatWrapping;
  texture.wrapT = RepeatWrapping;
  texture.repeat.set(4, 2);
  texture.magFilter = LinearFilter;
  texture.minFilter = LinearMipmapLinearFilter;
  texture.generateMipmaps = true;
  texture.needsUpdate = true;
  return texture;
}
