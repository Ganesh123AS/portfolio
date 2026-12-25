import type { ComponentType } from "react";

import type { ModuleName, ModuleProps } from "./module-contract";
import type { Fault } from "./shell-state";

type LoadFile = () => Promise<ComponentType<ModuleProps>>;

const files: Readonly<Record<ModuleName, LoadFile>> = {
  accounts: async () => (await import("./modules/accounts-module")).AccountsModule,
  statement: async () => (await import("./modules/statement-module")).StatementModule,
  requests: async () => (await import("./modules/requests-module")).RequestsModule,
};

export const loadingTime = 700;

export async function loadModule(
  name: ModuleName,
  fault: Fault | undefined,
): Promise<ComponentType<ModuleProps>> {
  await new Promise((resolve) => {
    setTimeout(resolve, loadingTime);
  });
  if (fault === "missing-file") throw new Error(`The file of the module ${name} is missing`);
  return files[name]();
}
