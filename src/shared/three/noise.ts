export function hash(x: number, y: number, z: number): number {
  let mixed = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647);
  mixed = Math.imul(mixed ^ (mixed >>> 13), 1274126177);
  return ((mixed ^ (mixed >>> 16)) >>> 0) / 4294967295;
}

export const ease = (value: number): number => value * value * (3 - 2 * value);
export const mix = (from: number, to: number, share: number): number => from + (to - from) * share;

export function readNoise(x: number, y: number, z: number, wrap = 0): number {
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
