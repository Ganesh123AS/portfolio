import { cn } from "cn";
import { Pause, Play, RotateCcw, Trophy } from "lucide-react";
import { type ReactElement, type ReactNode, useRef } from "react";
import { useTranslation } from "react-i18next";

import { Button } from "@/shared/ui/button";

import type { GameSession } from "./use-game-session";
import { useIsReady } from "./use-is-ready";

export interface GameStageProps {
  readonly session: GameSession;
  readonly message?: string | undefined;
  readonly status?: ReactNode;
  readonly gauge?: ReactNode;
  readonly className?: string;
  readonly onWarmUp?: () => void;
  readonly children: ReactNode;
}

interface CounterProps {
  readonly label: string;
  readonly value: number;
  readonly icon?: ReactNode;
}

export const GameCounter = ({ label, value, icon }: CounterProps): ReactElement => {
  const { i18n } = useTranslation();
  return (
    <p className="flex items-center gap-2">
      {icon}
      <span className="text-ink-soft">{label}</span>
      <span className="font-display text-2xl leading-none font-bold tabular-nums">
        {value.toLocaleString(i18n.language)}
      </span>
    </p>
  );
};

export const GameStage = ({
  session,
  message,
  status,
  gauge,
  className,
  onWarmUp,
  children,
}: GameStageProps): ReactElement => {
  const { t } = useTranslation("games");
  const isReady = useIsReady();
  const stage = useRef<HTMLDivElement>(null);
  const whole = useRef<HTMLDivElement>(null);
  const { phase, score, best, play, pause } = session;
  const labels = { ready: "play", paused: "resume", over: "again" } as const;

  return (
    <div
      ref={whole}
      className={cn("mx-auto w-full max-w-xl scroll-my-3 lg:scroll-mt-24", className)}
    >
      <div className="flex min-h-14 items-center justify-between gap-3 pb-3">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 sm:gap-x-5">
          <GameCounter label={t("score")} value={score} />
          <GameCounter
            label={t("best")}
            value={best}
            icon={<Trophy aria-hidden="true" className="size-5 text-engrave max-sm:hidden" />}
          />
          {status}
        </div>
        <Button
          variant="outline"
          className={cn("shrink-0", phase !== "playing" && "invisible")}
          onClick={pause}
        >
          <Pause aria-hidden="true" />
          {t("pause")}
        </Button>
      </div>
      {gauge}
      <div
        ref={stage}
        tabIndex={-1}
        className="relative isolate overflow-hidden rounded-xl border bg-surface outline-none"
        onPointerEnter={onWarmUp}
      >
        <div inert={phase !== "playing"}>{children}</div>
        {phase !== "playing" && (
          <div className="absolute inset-0 z-10 grid place-content-center justify-items-center gap-5 bg-paper/80 p-6 text-center">
            <p role="status" className="font-display text-3xl font-bold text-balance empty:hidden">
              {phase === "over" ? (message ?? t("over")) : phase === "paused" ? t("paused") : ""}
            </p>
            <Button
              size="lg"
              disabled={!isReady}
              className="h-16 px-9 text-xl"
              onClick={() => {
                play();
                stage.current?.focus({ preventScroll: true });
                whole.current?.scrollIntoView({ block: "nearest" });
              }}
            >
              {phase === "over" ? (
                <RotateCcw aria-hidden="true" className="size-6" />
              ) : (
                <Play aria-hidden="true" className="size-6 fill-current" />
              )}
              {t(labels[phase])}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};
