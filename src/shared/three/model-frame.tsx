import { cn } from "cn";
import {
  type ComponentType,
  lazy,
  type LazyExoticComponent,
  type ReactElement,
  Suspense,
  useCallback,
  useRef,
  useState,
} from "react";

import { SceneBoundary } from "./scene-boundary";
import type { SceneProps } from "./scene-props";
import { useSceneActivity } from "./use-scene-activity";

export type ModelName = "computer" | "earth";

interface ModelImage {
  readonly src: string;
  readonly width: number;
  readonly height: number;
}

const images: Readonly<Record<ModelName, ModelImage>> = {
  computer: { src: "/models/computer.webp", width: 960, height: 600 },
  earth: { src: "/models/earth.webp", width: 720, height: 720 },
};

const scenes: Readonly<Record<ModelName, LazyExoticComponent<ComponentType<SceneProps>>>> = {
  computer: lazy(() => import("./computer-scene")),
  earth: lazy(() => import("./earth-scene")),
};

export interface ModelFrameProps {
  readonly model: ModelName;
  readonly label: string;
  readonly isEager?: boolean;
  readonly className?: string;
}

export const ModelFrame = ({
  model,
  label,
  isEager = false,
  className,
}: ModelFrameProps): ReactElement => {
  const frame = useRef<HTMLDivElement>(null);
  const { isWanted, isActive } = useSceneActivity(frame);
  const [isReady, setIsReady] = useState<boolean>(false);
  const markReady = useCallback(() => {
    setIsReady(true);
  }, []);

  const image = images[model];
  const Scene = scenes[model];

  return (
    <div
      ref={frame}
      role="img"
      aria-label={label}
      data-model={model}
      data-ready={isReady}
      className={cn("relative", className)}
      style={{ aspectRatio: `${image.width} / ${image.height}` }}
    >
      <img
        src={image.src}
        width={image.width}
        height={image.height}
        alt=""
        loading={isEager ? "eager" : "lazy"}
        className={cn("absolute inset-0 size-full object-contain", isReady && "invisible")}
      />
      {isWanted && (
        <SceneBoundary>
          <Suspense fallback={null}>
            <div
              className={cn(
                "absolute inset-0 pointer-coarse:pointer-events-none",
                !isReady && "opacity-0",
              )}
            >
              <Scene isActive={isActive} onReady={markReady} />
            </div>
          </Suspense>
        </SceneBoundary>
      )}
    </div>
  );
};
