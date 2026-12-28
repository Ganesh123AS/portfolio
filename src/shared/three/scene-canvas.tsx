import "./quiet-clock";

import { Canvas } from "@react-three/fiber";
import { type ReactElement, type ReactNode, Suspense, useEffect } from "react";

export interface SceneCanvasProps {
  readonly cameraPosition: readonly [x: number, y: number, z: number];
  readonly fieldOfView: number;
  readonly isActive: boolean;
  readonly onReady: () => void;
  readonly children: ReactNode;
}

interface ReadySignalProps {
  readonly onReady: () => void;
}

const ReadySignal = ({ onReady }: ReadySignalProps): null => {
  useEffect(() => {
    const frame = requestAnimationFrame(onReady);
    return () => {
      cancelAnimationFrame(frame);
    };
  }, [onReady]);
  return null;
};

export const SceneCanvas = ({
  cameraPosition,
  fieldOfView,
  isActive,
  onReady,
  children,
}: SceneCanvasProps): ReactElement => {
  return (
    <Canvas
      frameloop={isActive ? "demand" : "never"}
      dpr={[1, 1.75]}
      gl={{ alpha: true, antialias: true, powerPreference: "low-power" }}
      camera={{ position: [...cameraPosition], fov: fieldOfView, near: 0.1, far: 200 }}
    >
      <Suspense fallback={null}>
        {children}
        <ReadySignal onReady={onReady} />
      </Suspense>
    </Canvas>
  );
};
