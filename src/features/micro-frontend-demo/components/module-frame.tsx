import { cn } from "cn";
import {
  CircleCheck,
  CircleX,
  FileX,
  LoaderCircle,
  type LucideIcon,
  RotateCw,
  Zap,
} from "lucide-react";
import type { ReactElement } from "react";
import { useTranslation } from "react-i18next";

import { Button } from "@/shared/ui/button";

import type { AccountId } from "../accounts";
import type { ModuleName } from "../module-contract";
import type { ModuleState, ModuleStatus, ShellAction } from "../shell-state";
import { useModule } from "../use-module";
import { ModuleContent } from "./module-content";

interface Look {
  readonly icon: LucideIcon;
  readonly tone: string;
}

const looks: Readonly<Record<ModuleStatus, Look>> = {
  loading: {
    icon: LoaderCircle,
    tone: "text-hold [&>svg]:animate-spin motion-reduce:[&>svg]:animate-none",
  },
  running: { icon: CircleCheck, tone: "text-engrave" },
  "not-loaded": { icon: FileX, tone: "text-stamp" },
  crashed: { icon: CircleX, tone: "text-stamp" },
};

export interface ModuleFrameProps {
  readonly name: ModuleName;
  readonly state: ModuleState;
  readonly account: AccountId;
  readonly onAction: (action: ShellAction) => void;
}

export const ModuleFrame = ({ name, state, account, onAction }: ModuleFrameProps): ReactElement => {
  const { t } = useTranslation("lab");
  const { status, attempt, fault } = state;
  const component = useModule(name, state, (event, loadedAttempt) => {
    onAction({ kind: "report", module: name, attempt: loadedAttempt, event });
  });
  const { icon: Icon, tone } = looks[status];
  const hasStopped = status === "crashed" || status === "not-loaded";
  const titleId = `module-${name}`;

  return (
    <section
      aria-labelledby={titleId}
      aria-busy={status === "loading"}
      className={cn(
        "flex min-w-0 flex-col rounded-lg border bg-card",
        hasStopped && "border-stamp",
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-x-4 border-b px-4 py-3">
        <h3 id={titleId} className="text-xl font-bold">
          {t(`shell.modules.${name}`)}
        </h3>
        <p data-status={status} className={cn("flex items-center gap-1.5 font-semibold", tone)}>
          <Icon aria-hidden="true" className="size-4 shrink-0" />
          {t(`shell.statuses.${status}`)}
        </p>
      </div>
      <div className="min-h-64 flex-1 p-4">
        {status === "running" && component !== undefined && (
          <ModuleContent
            component={component}
            mustCrash={fault === "crash"}
            account={account}
            onChooseAccount={(chosen) => {
              onAction({ kind: "choose-account", account: chosen });
            }}
            onCrash={() => {
              onAction({ kind: "report", module: name, attempt, event: "crashed" });
            }}
          />
        )}
        {hasStopped && (
          <>
            <p>{t(`shell.failures.${status}`)}</p>
            <Button
              className="mt-4"
              onClick={() => {
                onAction({ kind: "load", module: name });
              }}
            >
              <RotateCw aria-hidden="true" />
              {t("shell.actions.reload")}
            </Button>
          </>
        )}
      </div>
      <div className="flex flex-wrap gap-2 border-t p-3">
        <Button
          variant="outline"
          aria-disabled={status !== "running"}
          aria-describedby={titleId}
          className="aria-disabled:opacity-50"
          onClick={() => {
            onAction({ kind: "break", module: name });
          }}
        >
          <Zap aria-hidden="true" />
          {t("shell.actions.crash")}
        </Button>
        <Button
          variant="ghost"
          aria-describedby={titleId}
          onClick={() => {
            onAction({ kind: "load", module: name, fault: "missing-file" });
          }}
        >
          <FileX aria-hidden="true" />
          {t("shell.actions.hideFile")}
        </Button>
      </div>
    </section>
  );
};
