import type { InstancedMesh } from "three";

import { flight, type Swarm } from "@/core/games/sky-runner";

const matrixSize = 16;
const mountainSpan = 150;
const mountainEnd = 2;
const sinkFrom = -14;
const clearWay = 11;

export function fillInstances(
  mesh: InstancedMesh,
  { x, y, z, size }: Swarm,
  turn: number,
  spread: number,
  tilt = 0,
): void {
  const matrices = mesh.instanceMatrix.array;
  let shown = 0;
  for (let index = 0; index < z.length; index += 1) {
    const away = z[index] ?? 0;
    const fade = away > 0 ? Math.max(0, 1 - away / flight.behind) : 1;
    const scale = (size[index] ?? 0) * fade;
    if (scale === 0) continue;
    const angle = turn + index * spread;
    const cos = Math.cos(angle) * scale;
    const sin = Math.sin(angle) * scale;
    const tiltCos = Math.cos(index * tilt);
    const tiltSin = Math.sin(index * tilt);
    const at = shown * matrixSize;
    matrices[at] = cos;
    matrices[at + 2] = -sin;
    matrices[at + 4] = sin * tiltSin;
    matrices[at + 5] = tiltCos * scale;
    matrices[at + 6] = cos * tiltSin;
    matrices[at + 8] = sin * tiltCos;
    matrices[at + 9] = -tiltSin * scale;
    matrices[at + 10] = cos * tiltCos;
    matrices[at + 12] = x[index] ?? 0;
    matrices[at + 13] = y[index] ?? 0;
    matrices[at + 14] = away;
    matrices[at + 15] = 1;
    shown += 1;
  }
  mesh.count = shown;
  mesh.instanceMatrix.needsUpdate = true;
}

export function placeMountains(mesh: InstancedMesh, distance: number): void {
  const matrices = mesh.instanceMatrix.array;
  for (let index = 0; index < mesh.count; index += 1) {
    const place = index * (mountainSpan / mesh.count) + distance * 0.55;
    const z = (place % mountainSpan) - mountainSpan + mountainEnd;
    const rise = z > sinkFrom ? (mountainEnd - z) / (mountainEnd - sinkFrom) : 1;
    const height = (7 + ((index * 37) % 11)) * rise;
    const width = 7 + ((index * 37) % 11) * 0.7;
    const away = clearWay + width + ((index * 53) % 13);
    const at = index * matrixSize;
    matrices[at] = width;
    matrices[at + 5] = height;
    matrices[at + 10] = width;
    matrices[at + 12] = index % 2 === 0 ? -away : away;
    matrices[at + 13] = height / 2 - 1.5;
    matrices[at + 14] = z;
    matrices[at + 15] = 1;
  }
  mesh.instanceMatrix.needsUpdate = true;
}
