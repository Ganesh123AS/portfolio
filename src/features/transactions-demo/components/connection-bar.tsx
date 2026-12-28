import { cn } from "cn";
import { LoaderCircle, type LucideIcon, Pause, Play, PlugZap, Unplug, Wifi } from "lucide-react";
import type { ReactElement } from "react";
import { useTranslation } from "react-i18next";

import type { ConnectionState, FeedState } from "@/core/transactions/transactions";
import { formatNumber } from "@/i18n/numbers";
import { useLocale } from "@/i18n/use-locale";
import { Button } from "@/shared/ui/button";

type ShownState = ConnectionState | "paused";

interface Look {
  readonly icon: LucideIcon;
  readonly tone: string;
}

const waiting: Look = {
  icon: LoaderCircle,
  tone: "text-hold [&>svg]:animate-spin motion-reduce:[&>svg]:animate-none",
};

const looks: Readonly<Record<ShownState, Look>> = {
  connecting: waiting,
  live: { icon: Wifi, tone: "text-engrave" },
  paused: { icon: Pause, tone: "text-ink-soft" },
  offline: { icon: Unplug, tone: "text-stamp" },
  reconnecting: waiting,
  "catching-up": waiting,
};

export interface ConnectionBarProps {
  readonly feed: FeedState;
  readonly isPaused: boolean;
  readonly onDrop: () => void;
  readonly onReconnect: () => void;
  readonly onTogglePause: () => void;
}

export const ConnectionBar = ({
  feed,
  isPaused,
  onDrop,
  onReconnect,
  onTogglePause,
}: ConnectionBarProps): ReactElement => {
  const { t } = useTranslation("lab");
  const locale = useLocale();
  const { connection, caughtUp } = feed;
  const isLive = connection === "live";
  const shown: ShownState = isLive && isPaused ? "paused" : connection;
  const { icon: Icon, tone } = looks[shown];
  const isOffline = connection === "offline";
  const canSwitch = isLive || isOffline;

  return (
    <section
      aria-labelledby="connection-title"
      className="flex flex-wrap items-center justify-between gap-x-8 gap-y-4 rounded-lg border bg-card p-4 md:px-6"
    >
      <div className="min-w-0 flex-1 basis-72">
        <h2 id="connection-title" className="sr-only">
          {t("transactions.connection.title")}
        </h2>
        <p
          role="status"
          data-connection={shown}
          className={cn("flex min-h-12 items-center gap-2.5 font-semibold", tone)}
        >
          <Icon aria-hidden="true" className="size-5 shrink-0" />
          {shown === "live" && caughtUp > 0
            ? t("transactions.connection.caughtUp", { total: formatNumber(caughtUp, locale) })
            : t(`transactions.connection.${shown}`)}
        </p>
      </div>
      <div className="flex flex-wrap gap-3">
        <Button
          variant={isOffline ? "default" : "outline"}
          aria-disabled={!canSwitch}
          className="aria-disabled:opacity-50"
          onClick={() => {
            if (isOffline) onReconnect();
            else if (isLive) onDrop();
          }}
        >
          {isOffline ? <PlugZap aria-hidden="true" /> : <Unplug aria-hidden="true" />}
          {isOffline ? t("transactions.actions.reconnect") : t("transactions.actions.drop")}
        </Button>
        <Button variant="ghost" onClick={onTogglePause}>
          {isPaused ? <Play aria-hidden="true" /> : <Pause aria-hidden="true" />}
          {isPaused ? t("transactions.actions.resume") : t("transactions.actions.pause")}
        </Button>
      </div>
    </section>
  );
};
