import type { AccountId } from "./accounts";
import type { ModuleName } from "./module-contract";

export type Fault = "missing-file" | "crash";
export type ModuleStatus = "loading" | "running" | "not-loaded" | "crashed";
export type ShellEvent = Exclude<ModuleStatus, "loading"> | "asked";

export interface ModuleState {
  readonly status: ModuleStatus;
  readonly attempt: number;
  readonly fault: Fault | undefined;
}

export interface LogEntry {
  readonly id: number;
  readonly module: ModuleName;
  readonly event: ShellEvent;
}

export interface ShellState {
  readonly account: AccountId;
  readonly modules: Readonly<Record<ModuleName, ModuleState>>;
  readonly log: readonly LogEntry[];
}

export type ShellAction =
  | { readonly kind: "choose-account"; readonly account: AccountId }
  | { readonly kind: "load"; readonly module: ModuleName; readonly fault?: "missing-file" }
  | { readonly kind: "break"; readonly module: ModuleName }
  | {
      readonly kind: "report";
      readonly module: ModuleName;
      readonly attempt: number;
      readonly event: Exclude<ShellEvent, "asked">;
    };

const firstModule: ModuleState = { status: "loading", attempt: 1, fault: undefined };

export const firstShell: ShellState = {
  account: "savings",
  modules: { accounts: firstModule, statement: firstModule, requests: firstModule },
  log: [],
};

function changeModule(
  state: ShellState,
  name: ModuleName,
  change: Partial<ModuleState>,
  event?: ShellEvent,
): ShellState {
  return {
    ...state,
    modules: { ...state.modules, [name]: { ...state.modules[name], ...change } },
    log:
      event === undefined
        ? state.log
        : [{ id: state.log.length + 1, module: name, event }, ...state.log],
  };
}

export function updateShell(state: ShellState, action: ShellAction): ShellState {
  if (action.kind === "choose-account") return { ...state, account: action.account };

  const { module: name } = action;
  const current = state.modules[name];
  switch (action.kind) {
    case "load":
      return changeModule(
        state,
        name,
        { status: "loading", attempt: current.attempt + 1, fault: action.fault },
        "asked",
      );
    case "break":
      return current.status === "running" ? changeModule(state, name, { fault: "crash" }) : state;
    case "report":
      return action.attempt === current.attempt && action.event !== current.status
        ? changeModule(state, name, { status: action.event }, action.event)
        : state;
  }
}
