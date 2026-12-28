import type { InstancedMesh } from "three";

import type { Swarm } from "@/core/games/sky-runner";

const matrixSize = 16;

export function fillInstances(
  mesh: InstancedMesh,
  { x, y, z, size }: Swarm,
  turn: number,
  shape: number,
): void {
  const matrices = mesh.instanceMatrix.array;
  for (let index = 0; index < z.length; index += 1) {
    const scale = (size[index] ?? 0) * shape;
    const angle = turn + index;
    const cos = Math.cos(angle) * scale;
    const sin = Math.sin(angle) * scale;
    const at = index * matrixSize;
    matrices[at] = cos;
    matrices[at + 2] = -sin;
    matrices[at + 5] = scale;
    matrices[at + 8] = sin;
    matrices[at + 10] = cos;
    matrices[at + 12] = x[index] ?? 0;
    matrices[at + 13] = y[index] ?? 0;
    matrices[at + 14] = z[index] ?? 0;
    matrices[at + 15] = 1;
  }
  mesh.instanceMatrix.needsUpdate = true;
}

export function placeMountains(mesh: InstancedMesh, distance: number): void {
  const matrices = mesh.instanceMatrix.array;
  const span = 150;
  for (let index = 0; index < mesh.count; index += 1) {
    const isLeft = index % 2 === 0;
    const height = 7 + ((index * 37) % 11);
    const width = height * 0.75;
    const away = 15 + ((index * 53) % 17);
    const z = ((index * (span / mesh.count) + distance * 0.55) % span) - span + 10;
    const at = index * matrixSize;
    matrices[at] = width;
    matrices[at + 5] = height;
    matrices[at + 10] = width;
    matrices[at + 12] = isLeft ? -away : away;
    matrices[at + 13] = height / 2 - 1.5;
    matrices[at + 14] = z;
    matrices[at + 15] = 1;
  }
  mesh.instanceMatrix.needsUpdate = true;
}
