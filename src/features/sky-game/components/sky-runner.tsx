import {
  lazy,
  type PointerEvent,
  type ReactElement,
  Suspense,
  useCallback,
  useRef,
  useState,
} from "react";
import { useTranslation } from "react-i18next";

import {
  flight,
  scoreFlight,
  type SkyGame,
  skyLimits,
  startFlight,
  steerShip,
} from "@/core/games/sky-runner";
import { GameCounter, GameStage, useGameSession, useSteering } from "@/shared/game";
import { useTheme } from "@/shared/theme";
import { SceneBoundary } from "@/shared/three/scene-boundary";

import type * as SceneModule from "./sky-scene";

const loadScene = (): Promise<typeof SceneModule> => import("./sky-scene");
const SkyScene = lazy(loadScene);

const warmUp = (): void => {
  void loadScene();
};

export const SkyRunner = (): ReactElement => {
  const { t } = useTranslation("games");
  const { colors } = useTheme();
  const game = useRef<SkyGame>(null);
  const [shields, setShields] = useState<number>(3);
  const [crystals, setCrystals] = useState<number>(0);
  const session = useGameSession("sky-runner", () => {
    game.current = startFlight(Math.random);
  });
  const isPlaying = session.phase === "playing";
  const steering = useSteering(isPlaying);
  const { setScore, finish } = session;

  const report = useCallback(
    (current: SkyGame): void => {
      setShields(current.shields);
      setCrystals(current.collected);
      if (current.isOver) finish(scoreFlight(current));
      else setScore(scoreFlight(current));
    },
    [finish, setScore],
  );

  const follow = ({ currentTarget, clientX, clientY }: PointerEvent<HTMLDivElement>): void => {
    if (game.current === null) return;
    const { left, top, width, height } = currentTarget.getBoundingClientRect();
    const x = ((clientX - left) / width) * 2 - 1;
    const y = 1 - (clientY - top) / height;
    steerShip(
      game.current,
      x * flight.halfWidth * 1.15,
      skyLimits.bottom + y * (skyLimits.top - skyLimits.bottom) * 1.1,
    );
  };

  const message = <p className="grid size-full place-content-center p-6">{t("sky.noScene")}</p>;

  return (
    <GameStage
      session={session}
      className="max-w-5xl"
      onWarmUp={warmUp}
      status={
        <>
          <GameCounter label={t("sky.shields")} value={shields} />
          <GameCounter label={t("sky.crystals")} value={crystals} />
        </>
      }
    >
      <div
        role="img"
        aria-label={t("sky.board")}
        className="blueprint aspect-4/5 touch-none select-none sm:aspect-video"
        onPointerDown={follow}
        onPointerMove={follow}
      >
        {session.phase !== "ready" && (
          <SceneBoundary fallback={message}>
            <Suspense
              fallback={<p className="grid size-full place-content-center">{t("loading")}</p>}
            >
              <SkyScene
                game={game}
                steering={steering}
                colors={colors}
                isRunning={isPlaying}
                onChange={report}
              />
            </Suspense>
          </SceneBoundary>
        )}
      </div>
    </GameStage>
  );
};
