import { type ComponentType, useEffect, useEffectEvent, useState } from "react";

import { loadModule } from "./load-module";
import type { ModuleName, ModuleProps } from "./module-contract";
import type { ModuleState } from "./shell-state";

export type LoadResult = "running" | "not-loaded";

export function useModule(
  name: ModuleName,
  { attempt, fault }: ModuleState,
  onResult: (result: LoadResult, attempt: number) => void,
): ComponentType<ModuleProps> | undefined {
  const [loaded, setLoaded] = useState<ComponentType<ModuleProps> | undefined>(undefined);
  const report = useEffectEvent(onResult);
  const load = useEffectEvent(() => loadModule(name, fault));

  useEffect(() => {
    let isCurrent = true;
    load().then(
      (component) => {
        if (!isCurrent) return;
        setLoaded(() => component);
        report("running", attempt);
      },
      () => {
        if (isCurrent) report("not-loaded", attempt);
      },
    );
    return () => {
      isCurrent = false;
    };
  }, [attempt]);

  return loaded;
}
