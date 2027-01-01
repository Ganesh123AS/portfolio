import { cn } from "cn";
import { Maximize, Pause, Play, RotateCcw, Trophy } from "lucide-react";
import { type ReactElement, type ReactNode, useId, useRef } from "react";
import { useTranslation } from "react-i18next";

import { difficulties } from "@/core/games/games";
import { Button } from "@/shared/ui/button";

import type { GameSession } from "./use-game-session";
import { useIsReady } from "./use-is-ready";

export interface GameStageProps {
  readonly session: GameSession;
  readonly message?: string | undefined;
  readonly status?: ReactNode;
  readonly gauge?: ReactNode;
  readonly className?: string;
  readonly fillsScreen?: boolean;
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

const fillScreen = async (element: HTMLElement | null): Promise<void> => {
  if (element === null || !("requestFullscreen" in element)) return;
  if (document.fullscreenElement === element) return;
  try {
    await element.requestFullscreen();
  } catch {
    element.scrollIntoView({ block: "nearest" });
  }
};

const switchScreen = async (element: HTMLElement | null): Promise<void> => {
  if (document.fullscreenElement) await document.exitFullscreen();
  else await fillScreen(element);
};

export const GameStage = ({
  session,
  message,
  status,
  gauge,
  className,
  fillsScreen = false,
  onWarmUp,
  children,
}: GameStageProps): ReactElement => {
  const { t } = useTranslation("games");
  const modeId = useId();
  const isReady = useIsReady();
  const stage = useRef<HTMLDivElement>(null);
  const whole = useRef<HTMLDivElement>(null);
  const { phase, score, best, difficulty, choose, play, pause } = session;
  const labels = { ready: "play", paused: "resume", over: "again" } as const;

  return (
    <div
      ref={whole}
      className={cn(
        "group/game mx-auto w-full max-w-xl scroll-my-3 fullscreen:flex fullscreen:flex-col fullscreen:bg-paper fullscreen:p-3 lg:scroll-mt-24",
        className,
      )}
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
        <div className="flex shrink-0 gap-2">
          {fillsScreen && (
            <Button
              variant="outline"
              aria-label={t("fullScreen")}
              onClick={() => {
                void switchScreen(whole.current);
              }}
            >
              <Maximize aria-hidden="true" />
            </Button>
          )}
          <Button
            variant="outline"
            className={cn("shrink-0", phase !== "playing" && "invisible")}
            onClick={pause}
          >
            <Pause aria-hidden="true" />
            {t("pause")}
          </Button>
        </div>
      </div>
      {gauge}
      <div
        ref={stage}
        tabIndex={-1}
        className="relative isolate overflow-hidden rounded-xl border bg-surface outline-none group-fullscreen/game:min-h-0 group-fullscreen/game:flex-1"
        onPointerEnter={onWarmUp}
      >
        <div inert={phase !== "playing"} className="group-fullscreen/game:h-full">
          {children}
        </div>
        {phase !== "playing" && (
          <div className="absolute inset-0 z-10 grid place-content-center justify-items-center gap-5 bg-paper/80 p-6 text-center">
            <p role="status" className="font-display text-3xl font-bold text-balance empty:hidden">
              {phase === "over" ? (message ?? t("over")) : phase === "paused" ? t("paused") : ""}
            </p>
            {phase !== "paused" && (
              <div
                role="group"
                aria-labelledby={modeId}
                className="grid justify-items-center gap-3"
              >
                <p id={modeId} className="text-lg font-semibold">
                  {t("mode")}
                </p>
                <div className="flex flex-wrap justify-center gap-2">
                  {difficulties.map((mode) => (
                    <Button
                      key={mode}
                      variant={mode === difficulty ? "default" : "outline"}
                      aria-pressed={mode === difficulty}
                      disabled={!isReady}
                      onClick={() => {
                        choose(mode);
                      }}
                    >
                      {t(`modes.${mode}`)}
                    </Button>
                  ))}
                </div>
              </div>
            )}
            <Button
              size="lg"
              disabled={!isReady || difficulty === undefined}
              className="h-16 px-9 text-xl"
              onClick={() => {
                play();
                if (fillsScreen) void fillScreen(whole.current);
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
