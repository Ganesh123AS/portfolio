import { OrbitControls, useGLTF } from "@react-three/drei";
import type { ReactElement } from "react";

import { themes } from "@/shared/theme";

import { SceneCanvas } from "./scene-canvas";
import type { SceneProps } from "./scene-props";

const ComputerModel = (): ReactElement => {
  const { scene } = useGLTF("/models/computer.glb", false, false);
  return (
    <primitive object={scene} scale={0.78} position={[0, -2.1, 0]} rotation={[-0.01, -0.2, -0.1]} />
  );
};

const ComputerScene = ({ isActive, onReady }: SceneProps): ReactElement => {
  return (
    <SceneCanvas cameraPosition={[20, 3, 5]} fieldOfView={25} isActive={isActive} onReady={onReady}>
      <hemisphereLight args={[themes.light.surface, themes.light.inkSoft, 1.6]} />
      <pointLight intensity={2} decay={0} />
      <directionalLight position={[12, 18, 10]} intensity={1.6} />
      <OrbitControls
        enableZoom={false}
        enablePan={false}
        maxPolarAngle={Math.PI / 2}
        minPolarAngle={Math.PI / 2.4}
      />
      <ComputerModel />
    </SceneCanvas>
  );
};

export default ComputerScene;
