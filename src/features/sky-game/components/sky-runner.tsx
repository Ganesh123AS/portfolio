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
import { fullLife } from "@/core/games/life";
import { countLevel } from "@/core/games/sky-levels";
import { GameCounter, GameStage, LifeBar, useGameSession, useSteering } from "@/shared/game";
import { useTheme } from "@/shared/theme";
import { ErrorBoundary } from "@/shared/ui/error-boundary";
import { LoadingPanel } from "@/shared/ui/loading-panel";

import type * as SceneModule from "./sky-scene";

const loadScene = (): Promise<typeof SceneModule> => import("./sky-scene");
const SkyScene = lazy(loadScene);

const warmUp = (): void => {
  void loadScene();
};

type Plane = Pick<SkyGame, "life" | "power" | "hits" | "lastDamage">;

const newPlane: Plane = { life: fullLife, power: flight.minPower, hits: 0, lastDamage: 0 };

const readPlane = ({ life, power, hits, lastDamage }: SkyGame): Plane => ({
  life,
  power,
  hits,
  lastDamage,
});

export const SkyRunner = (): ReactElement => {
  const { t } = useTranslation("games");
  const { colors } = useTheme();
  const game = useRef<SkyGame>(null);
  const [plane, setPlane] = useState<Plane>(newPlane);
  const session = useGameSession("sky-runner", (difficulty) => {
    game.current = startFlight(Math.random, difficulty);
    setPlane(newPlane);
  });
  const isPlaying = session.phase === "playing";
  const steering = useSteering(isPlaying);
  const { setScore, finish } = session;

  const report = useCallback(
    (current: SkyGame): void => {
      setPlane((shown) =>
        shown.life === current.life && shown.power === current.power && shown.hits === current.hits
          ? shown
          : readPlane(current),
      );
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

  const message = <p className="grid size-full place-content-center p-6">{t("noScene")}</p>;

  return (
    <GameStage
      session={session}
      className="max-w-5xl"
      onWarmUp={warmUp}
      gauge={<LifeBar life={plane.life} hits={plane.hits} damage={plane.lastDamage} />}
      status={
        <>
          <GameCounter label={t("sky.power")} value={plane.power} />
          <GameCounter label={t("level")} value={countLevel(session.score)} />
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
          <ErrorBoundary fallback={message}>
            <Suspense fallback={<LoadingPanel label={t("loading")} className="size-full" />}>
              <SkyScene
                game={game}
                steering={steering}
                colors={colors}
                isRunning={isPlaying}
                onChange={report}
              />
            </Suspense>
          </ErrorBoundary>
        )}
      </div>
    </GameStage>
  );
};
