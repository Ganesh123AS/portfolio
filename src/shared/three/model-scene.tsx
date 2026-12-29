import { type ReactElement, useEffect, useRef, useState } from "react";

import { type ModelName, modelSettings } from "./model-settings";
import { createModelView, type ModelView } from "./model-view";

export interface ModelSceneProps {
  readonly model: ModelName;
  readonly isActive: boolean;
  readonly onReady: () => void;
}

const ModelScene = ({ model, isActive, onReady }: ModelSceneProps): ReactElement => {
  const canvas = useRef<HTMLCanvasElement>(null);
  const view = useRef<ModelView>(null);
  const [failure, setFailure] = useState<Error | null>(null);

  useEffect(() => {
    const element = canvas.current;
    if (element === null) return;
    const created = createModelView(element, modelSettings[model]);
    view.current = created;
    const observer = new ResizeObserver(([entry]) => {
      if (entry !== undefined) created.resize(entry.contentRect.width, entry.contentRect.height);
    });
    observer.observe(element);
    created.load().then(onReady, (reason: unknown) => {
      setFailure(new Error("The 3D model did not load", { cause: reason }));
    });
    return () => {
      observer.disconnect();
      created.dispose();
      view.current = null;
    };
  }, [model, onReady]);

  useEffect(() => {
    view.current?.setActive(isActive);
  }, [isActive, model]);

  if (failure !== null) throw failure;
  return <canvas ref={canvas} className="block size-full" />;
};

export default ModelScene;
