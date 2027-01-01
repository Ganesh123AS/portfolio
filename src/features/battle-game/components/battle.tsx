import { lazy, type ReactElement, Suspense, useCallback, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

import { type BattleGame, scoreBattle, startBattle } from "@/core/games/battle";
import { botCount, countBattleLevel } from "@/core/games/battle-levels";
import { GameCounter, GameStage, LifeBar, useGameSession } from "@/shared/game";
import { useTheme } from "@/shared/theme";
import { ErrorBoundary } from "@/shared/ui/error-boundary";
import { LoadingPanel } from "@/shared/ui/loading-panel";

import { type BattleStatus, newStatus, updateStatus } from "../battle-status";
import { useControls } from "../use-controls";
import { BattleHud } from "./battle-hud";
import type * as SceneModule from "./battle-scene";
import { TouchButtons } from "./touch-buttons";

const loadScene = (): Promise<typeof SceneModule> => import("./battle-scene");
const BattleScene = lazy(loadScene);

const warmUp = (): void => {
  void loadScene();
};

export const Battle = (): ReactElement => {
  const { t } = useTranslation("games");
  const { colors } = useTheme();
  const game = useRef<BattleGame>(null);
  const board = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<BattleStatus>(newStatus);
  const session = useGameSession("last-standing", (difficulty) => {
    game.current = startBattle(Math.random, difficulty);
    setStatus(newStatus);
  });
  const isPlaying = session.phase === "playing";
  const { setScore, finish } = session;
  const { controls, fire, run, ask } = useControls(isPlaying, board, session.pause);

  const report = useCallback(
    (current: BattleGame): void => {
      setStatus((shown) => updateStatus(shown, current));
      if (current.isOver) finish(scoreBattle(current));
      else setScore(scoreBattle(current));
    },
    [finish, setScore],
  );

  const message = <p className="grid size-full place-content-center p-6">{t("noScene")}</p>;

  return (
    <GameStage
      session={session}
      className="max-w-none"
      fillsScreen
      onWarmUp={warmUp}
      message={
        status.isWon
          ? t("battle.won")
          : t("battle.lost", { place: status.left + 1, all: botCount + 1 })
      }
      gauge={<LifeBar life={status.life} hits={status.hits} damage={status.lastDamage} />}
      status={
        <>
          <GameCounter label={t("battle.kills")} value={status.kills} />
          <GameCounter label={t("battle.left")} value={status.left} />
          <GameCounter label={t("level")} value={countBattleLevel(status.left)} />
        </>
      }
    >
      <div
        ref={board}
        className="blueprint relative aspect-4/5 touch-none select-none group-fullscreen/game:aspect-auto group-fullscreen/game:h-full sm:aspect-video"
      >
        <div role="img" aria-label={t("battle.board")} className="absolute inset-0">
          {session.phase !== "ready" && (
            <ErrorBoundary fallback={message}>
              <Suspense fallback={<LoadingPanel label={t("loading")} className="size-full" />}>
                <BattleScene
                  game={game}
                  controls={controls}
                  colors={colors}
                  isRunning={isPlaying}
                  onChange={report}
                />
              </Suspense>
            </ErrorBoundary>
          )}
        </div>
        {session.phase !== "ready" && (
          <>
            <BattleHud status={status} onAsk={ask} />
            <TouchButtons onFire={fire} onRun={run} onAsk={ask} />
          </>
        )}
      </div>
    </GameStage>
  );
};
