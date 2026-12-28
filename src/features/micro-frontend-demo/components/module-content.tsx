import type { ComponentType, ReactElement } from "react";

import type { ModuleProps } from "../module-contract";
import { CrashingModule } from "./crashing-module";
import { ErrorBoundary } from "./error-boundary";

export interface ModuleContentProps extends ModuleProps {
  readonly component: ComponentType<ModuleProps>;
  readonly mustCrash: boolean;
  readonly onCrash: () => void;
}

export const ModuleContent = ({
  component: Module,
  mustCrash,
  account,
  onChooseAccount,
  onCrash,
}: ModuleContentProps): ReactElement => {
  return (
    <ErrorBoundary onError={onCrash}>
      {mustCrash ? (
        <CrashingModule />
      ) : (
        <Module account={account} onChooseAccount={onChooseAccount} />
      )}
    </ErrorBoundary>
  );
};
