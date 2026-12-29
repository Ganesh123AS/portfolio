import {
  BrickWall,
  Combine,
  Crosshair,
  Grid3x3,
  Layers,
  type LucideIcon,
  Rocket,
  Worm,
} from "lucide-react";

import type { GameId } from "@/core/games/games";

export const gameIcons: Readonly<Record<GameId, LucideIcon>> = {
  "tic-tac-toe": Grid3x3,
  "memory-match": Layers,
  "number-merge": Combine,
  snake: Worm,
  "brick-breaker": BrickWall,
  "last-standing": Crosshair,
  "sky-runner": Rocket,
};
