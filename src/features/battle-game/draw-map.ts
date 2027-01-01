import type { BattleGame } from "@/core/games/battle";
import { battleMap, houses, houseSize, mapSize } from "@/core/games/battle-map";
import { river } from "@/core/games/battle-land";
import { roadHalf, roads } from "@/core/games/battle-roads";
import { fieldColors, type ThemeColors } from "@/shared/theme";

const scale = 1.5;
const edge = 4;
const alwaysShown = 3;

export const mapPixels = {
  width: Math.round((mapSize.halfX + edge) * 2 * scale),
  height: Math.round((mapSize.halfZ + edge) * 2 * scale),
} as const;

const across = (x: number): number => mapPixels.width / 2 + x * scale;
const down = (z: number): number => mapPixels.height / 2 + z * scale;

function drawDot(context: CanvasRenderingContext2D, x: number, z: number, radius: number): void {
  context.beginPath();
  context.arc(across(x), down(z), radius, 0, Math.PI * 2);
  context.fill();
}

function drawBox(
  context: CanvasRenderingContext2D,
  x: number,
  z: number,
  halfWidth: number,
  halfDepth: number,
): void {
  context.fillRect(
    across(x - halfWidth),
    down(z - halfDepth),
    halfWidth * 2 * scale,
    halfDepth * 2 * scale,
  );
}

function drawField(context: CanvasRenderingContext2D, colors: ThemeColors): void {
  context.fillStyle = colors.surface;
  context.fillRect(0, 0, mapPixels.width, mapPixels.height);
  context.fillStyle = fieldColors.sand;
  drawBox(
    context,
    (river.to + mapSize.halfX) / 2,
    0,
    (mapSize.halfX - river.to) / 2,
    mapSize.halfZ,
  );
  context.fillStyle = fieldColors.water;
  drawBox(context, (river.from + river.to) / 2, 0, (river.to - river.from) / 2, mapSize.halfZ);
  context.fillStyle = colors.line;
  for (const { along, at } of roads) {
    if (along === "x") drawBox(context, 0, at, mapSize.halfX, roadHalf);
    else drawBox(context, at, 0, roadHalf, mapSize.halfZ);
  }
  for (const { kind, x, z } of battleMap) {
    if (kind === "tree" || kind === "pine") drawDot(context, x, z, 3);
  }
  context.fillStyle = colors.inkSoft;
  for (const { kind, x, z, halfWidth, halfDepth } of battleMap) {
    if (kind === "crate") drawBox(context, x, z, halfWidth, halfDepth);
  }
  for (const { x, z } of houses) drawBox(context, x, z, houseSize.halfWidth, houseSize.halfDepth);
}

function drawMoving(
  context: CanvasRenderingContext2D,
  { zone, player, bots, loot, left, vehicles }: BattleGame,
  colors: ThemeColors,
): void {
  context.fillStyle = colors.caution;
  for (const { kind, x, z } of vehicles) drawDot(context, x, z, kind === "car" ? 4.5 : 2.5);
  context.fillStyle = colors.engrave;
  for (const { x, z, life, isThere } of loot) {
    if (isThere && life > 0) drawDot(context, x, z, 3.5);
  }
  context.strokeStyle = colors.engrave;
  context.lineWidth = 3;
  context.beginPath();
  context.arc(across(zone.x), down(zone.z), zone.radius * scale, 0, Math.PI * 2);
  context.stroke();
  context.strokeStyle = colors.ink;
  context.lineWidth = 2;
  context.beginPath();
  context.arc(across(zone.toX), down(zone.toZ), zone.toRadius * scale, 0, Math.PI * 2);
  context.stroke();
  context.fillStyle = colors.stamp;
  for (const { x, z, life, shownFor } of bots) {
    if (life > 0 && (shownFor > 0 || left <= alwaysShown)) drawDot(context, x, z, 5);
  }
  const [x, z] = [across(player.x), down(player.z)];
  const [sin, cos] = [Math.sin(player.yaw), Math.cos(player.yaw)];
  context.fillStyle = colors.ink;
  context.beginPath();
  context.moveTo(x - sin * 11, z - cos * 11);
  context.lineTo(x + sin * 7 + cos * 6, z + cos * 7 - sin * 6);
  context.lineTo(x + sin * 7 - cos * 6, z + cos * 7 + sin * 6);
  context.fill();
}

export type DrawMap = (
  context: CanvasRenderingContext2D,
  game: BattleGame,
  colors: ThemeColors,
) => void;

export function createMapPainter(): DrawMap {
  const layer = document.createElement("canvas");
  let drawnColors: ThemeColors | undefined;

  return (context, game, colors) => {
    if (colors !== drawnColors) {
      layer.width = mapPixels.width;
      layer.height = mapPixels.height;
      const layerContext = layer.getContext("2d");
      if (layerContext) drawField(layerContext, colors);
      drawnColors = colors;
    }
    context.drawImage(layer, 0, 0);
    drawMoving(context, game, colors);
  };
}
