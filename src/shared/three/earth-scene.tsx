import { OrbitControls, useGLTF } from "@react-three/drei";
import type { ReactElement } from "react";

import { themes } from "@/shared/theme";

import { SceneCanvas } from "./scene-canvas";
import type { SceneProps } from "./scene-props";

const EarthModel = (): ReactElement => {
  const { scene } = useGLTF("/models/earth.glb", false, false);
  return <primitive object={scene} scale={2.75} />;
};

const EarthScene = ({ isActive, onReady }: SceneProps): ReactElement => {
  return (
    <SceneCanvas cameraPosition={[-4, 3, 6]} fieldOfView={45} isActive={isActive} onReady={onReady}>
      <hemisphereLight args={[themes.light.surface, themes.light.paper, 3.2]} />
      <directionalLight position={[-6, 6, 8]} intensity={3} />
      <OrbitControls
        autoRotate={isActive}
        autoRotateSpeed={1.2}
        enableZoom={false}
        enablePan={false}
        maxPolarAngle={Math.PI / 2}
        minPolarAngle={Math.PI / 2}
      />
      <EarthModel />
    </SceneCanvas>
  );
};

export default EarthScene;
