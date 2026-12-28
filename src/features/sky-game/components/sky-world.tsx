import { useFrame } from "@react-three/fiber";
import { type ReactElement, type RefObject, useRef } from "react";
import type { GridHelper, Group, InstancedMesh, MeshStandardMaterial } from "three";

import { flight, type SkyGame, steerShip, stepFlight } from "@/core/games/sky-runner";
import type { Steering } from "@/shared/game";
import type { ThemeColors } from "@/shared/theme";

import { fillInstances, placeMountains } from "../fill-instances";

const mountainCount = 34;
const gridCell = 6;
const keySpeed = 13;
const longestFrame = 0.05;
const slowFrame = 1 / 42;

export interface SkyWorldProps {
  readonly game: RefObject<SkyGame | null>;
  readonly steering: RefObject<Steering>;
  readonly colors: ThemeColors;
  readonly isRunning: boolean;
  readonly onChange: (game: SkyGame) => void;
}

export const SkyWorld = ({
  game,
  steering,
  colors,
  isRunning,
  onChange,
}: SkyWorldProps): ReactElement => {
  const rocks = useRef<InstancedMesh>(null);
  const crystals = useRef<InstancedMesh>(null);
  const mountains = useRef<InstancedMesh>(null);
  const grid = useRef<GridHelper>(null);
  const ship = useRef<Group>(null);
  const hull = useRef<MeshStandardMaterial>(null);
  const pace = useRef<number>(1 / 60);

  useFrame((state, delta) => {
    const current = game.current;
    if (current === null) return;
    const seconds = Math.min(longestFrame, delta);
    if (isRunning) {
      const { x, y } = steering.current;
      if (x !== 0 || y !== 0) {
        steerShip(
          current,
          current.goalX + x * keySpeed * seconds,
          current.goalY + y * keySpeed * seconds,
        );
      }
      stepFlight(current, seconds, Math.random);
      onChange(current);

      pace.current += (seconds - pace.current) * 0.02;
      if (pace.current > slowFrame && state.viewport.dpr > 1) state.setDpr(1);
    }

    if (rocks.current) fillInstances(rocks.current, current.rocks, current.distance * 0.02, 1);
    if (crystals.current) {
      fillInstances(crystals.current, current.crystals, current.distance * 0.06, 1);
    }
    if (mountains.current) placeMountains(mountains.current, current.distance);
    grid.current?.position.setZ(current.distance % gridCell);
    if (ship.current) {
      const leanX = current.goalX - current.shipX;
      const leanY = current.goalY - current.shipY;
      ship.current.position.set(current.shipX, current.shipY, 0);
      ship.current.rotation.set(leanY * 0.12, -leanX * 0.06, -leanX * 0.16);
    }
    if (hull.current) hull.current.wireframe = current.safeFor > 0;
  });

  return (
    <>
      <color attach="background" args={[colors.paper]} />
      <fog attach="fog" args={[colors.paper, 45, 125]} />
      <hemisphereLight args={[colors.onPanel, colors.panel, 2.2]} />
      <directionalLight position={[6, 12, 8]} intensity={2} />

      <gridHelper
        ref={grid}
        args={[240, 240 / gridCell, colors.plateMid, colors.line]}
        position={[0, -1.5, 0]}
      />
      <instancedMesh
        ref={mountains}
        args={[undefined, undefined, mountainCount]}
        frustumCulled={false}
      >
        <coneGeometry args={[1, 1, 4]} />
        <meshLambertMaterial color={colors.line} flatShading />
      </instancedMesh>
      <instancedMesh
        ref={rocks}
        args={[undefined, undefined, flight.rockCount]}
        frustumCulled={false}
      >
        <icosahedronGeometry args={[1, 0]} />
        <meshLambertMaterial color={colors.plateMid} flatShading />
      </instancedMesh>
      <instancedMesh
        ref={crystals}
        args={[undefined, undefined, flight.crystalCount]}
        frustumCulled={false}
      >
        <octahedronGeometry args={[1, 0]} />
        <meshBasicMaterial color={colors.stamp} />
      </instancedMesh>

      <group ref={ship}>
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <coneGeometry args={[0.34, 1.7, 5]} />
          <meshStandardMaterial ref={hull} color={colors.ink} flatShading />
        </mesh>
        <mesh position={[0, -0.02, 0.35]}>
          <boxGeometry args={[1.9, 0.07, 0.5]} />
          <meshLambertMaterial color={colors.panel} />
        </mesh>
        <mesh position={[0, 0.28, 0.62]}>
          <boxGeometry args={[0.07, 0.5, 0.36]} />
          <meshLambertMaterial color={colors.panel} />
        </mesh>
      </group>
    </>
  );
};
