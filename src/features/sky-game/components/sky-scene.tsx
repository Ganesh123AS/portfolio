import { Canvas } from "@react-three/fiber";
import { memo, type ReactElement } from "react";

import { SkyWorld, type SkyWorldProps } from "./sky-world";

const SkyScene = (props: SkyWorldProps): ReactElement => (
  <Canvas
    frameloop={props.isRunning ? "always" : "demand"}
    dpr={[1, 1.75]}
    gl={{ antialias: true, powerPreference: "high-performance", stencil: false }}
    camera={{ position: [0, 4.6, 8.5], fov: 62, near: 0.1, far: 150 }}
    onCreated={({ camera }) => {
      camera.lookAt(0, 2.2, -12);
    }}
  >
    <SkyWorld {...props} />
  </Canvas>
);

export default memo(SkyScene);
