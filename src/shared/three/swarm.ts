import { type BufferGeometry, DynamicDrawUsage, InstancedMesh, type Material } from "three";

export type SwarmMesh = InstancedMesh<BufferGeometry, Material>;

export function createSwarmMesh(
  geometry: BufferGeometry,
  material: Material,
  count: number,
): SwarmMesh {
  const mesh = new InstancedMesh(geometry, material, count);
  mesh.instanceMatrix.setUsage(DynamicDrawUsage);
  mesh.frustumCulled = false;
  mesh.matrixAutoUpdate = false;
  return mesh;
}

export function disposeSwarms(meshes: readonly SwarmMesh[]): void {
  for (const mesh of meshes) {
    mesh.dispose();
    mesh.geometry.dispose();
    mesh.material.dispose();
  }
}
