import { describe, expect, test } from "vitest";

import {
  type BattleGame,
  type Bot,
  changeZoom,
  moveScope,
  type Orders,
  readGun,
  reloadGun,
  scoreBattle,
  startBattle,
  stepBattle,
  switchGun,
  takeGun,
  useDrink,
  useMedkit,
  jump,
  readFallDamage,
  turnPlayer,
} from "@/core/games/battle";
import { bridges, isDesert, readDepth, readPace, river } from "@/core/games/battle-land";
import { type GunName, gunNames, gunRules, loadGun } from "@/core/games/battle-guns";
import { botCount, readBattleLevel } from "@/core/games/battle-levels";
import {
  battleMap,
  canSee,
  castRay,
  isClear,
  findHouse,
  countStoreys,
  listStairs,
  houses,
  keepClear,
  mapSize,
  openSpots,
} from "@/core/games/battle-map";
import { walk } from "@/core/games/battle-player";
import { isBroken, openings } from "@/core/games/battle-openings";
import { restBot, takeCover } from "@/core/games/battle-wits";
import { isInZone, openZone, shrinkZone, zoneStages } from "@/core/games/battle-zone";
import { fullLife } from "@/core/games/life";

const { magazine } = gunRules.m416;
const frame = 1 / 60;
const rest: Orders = { moveX: 0, moveY: 0, isFiring: false, isAiming: false, isTouch: false };

function repeatable(seed = 7): () => number {
  let state = seed;
  return () => {
    state = (state * 48271) % 2147483647;
    return state / 2147483647;
  };
}

function run(
  game: BattleGame,
  seconds: number,
  orders: Orders = rest,
  random = repeatable(),
): void {
  for (let step = 0; step < seconds * 60; step += 1) stepBattle(game, orders, frame, random);
}

function takeBot(game: BattleGame, index: number): Bot {
  const bot = game.bots[index];
  if (bot === undefined) throw new Error(`There is no bot ${index}`);
  return bot;
}

function clearField(game: BattleGame): void {
  const lane = openSpots.find(
    ({ x, z }) =>
      Math.abs(x) < 70 && z > -60 && castRay({ x, y: 1, z }, { x: 0, y: 0, z: -1 }, 25) === 25,
  );
  if (lane === undefined) throw new Error("The map has no clear lane");
  Object.assign(game.player, { ...lane, yaw: 0 });
  game.pitch = 0;
  for (const bot of game.bots) Object.assign(bot, { x: 65, z: 65, thinkIn: Infinity });
}

function putAhead(game: BattleGame, index: number, away: number): Bot {
  const bot = takeBot(game, index);
  Object.assign(bot, { x: game.player.x, z: game.player.z - away, goalX: 0, goalZ: 0 });
  return bot;
}

function aimAt(game: BattleGame, bot: Bot, height: number, orders = rest): void {
  for (let turn = 0; turn < 8; turn += 1) {
    stepBattle(game, orders, 0, repeatable());
    const { camera, player } = game;
    const [awayX, awayZ] = [bot.x - camera.x, bot.z - camera.z];
    const pitch = Math.atan2(height - camera.y, Math.hypot(awayX, awayZ));
    turnPlayer(game, Math.atan2(-awayX, -awayZ) - player.yaw, pitch - game.pitch);
  }
  stepBattle(game, orders, 0, repeatable());
}

describe("battle map", () => {
  test("every starting place is free and there are enough of them", () => {
    expect(openSpots.length).toBeGreaterThan(botCount * 2);
    expect(openSpots.every(({ x, z }) => isClear(battleMap, x, z, 0.5))).toBe(true);
  });

  test("walls stop bullets, sight and walking", () => {
    const crate = battleMap.find(({ kind, top }) => kind === "crate" && top > 2);
    if (crate === undefined) throw new Error("The map has no tall crate");
    const from = { x: crate.x, y: 1.4, z: crate.z + 5 };
    const behind = { x: crate.x, y: 1.4, z: crate.z - 5 };
    expect(castRay(from, { x: 0, y: 0, z: -1 }, 50)).toBeCloseTo(5 - crate.halfDepth);
    expect(canSee(from, behind)).toBe(false);
    expect(canSee(from, { x: crate.x, y: 1.4, z: crate.z + 3 })).toBe(true);
    const spot = { x: crate.x, z: crate.z + crate.halfDepth };
    keepClear(spot, 0.45);
    expect(spot.z).toBeCloseTo(crate.z + crate.halfDepth + 0.45);
  });

  test("a tree trunk hides a soldier and a door lets one through", () => {
    const tree = battleMap.find(({ kind }) => kind === "tree");
    const house = houses[0];
    if (tree === undefined || house === undefined) throw new Error("The map is empty");
    const from = { x: tree.x, y: 1.6, z: tree.z + 4 };
    expect(canSee(from, { x: tree.x, y: 1.15, z: tree.z - 2 })).toBe(false);
    const door = { x: house.x, z: house.z + 4.5 };
    keepClear(door, 0.45);
    expect(door).toEqual({ x: house.x, z: house.z + 4.5 });
    expect([findHouse(house.x, house.z), findHouse(0, 0)]).toEqual([0, -1]);
  });

  test("nobody leaves the field", () => {
    const spot = { x: 500, z: -500 };
    keepClear(spot, 0.45);
    expect([spot.x, spot.z]).toEqual([mapSize.halfX, -mapSize.halfZ]);
  });
});

describe("battle zone", () => {
  test("waits, then gets smaller to the last stage and stays inside the one before", () => {
    const zone = openZone();
    const random = repeatable();
    const first = zone.radius;
    shrinkZone(zone, 10, random);
    expect(zone.radius).toBe(first);
    let before = { ...zone };
    for (let step = 0; step < 320 * 10; step += 1) {
      shrinkZone(zone, 0.1, random);
      const moved = Math.hypot(zone.x - before.x, zone.z - before.z);
      expect(moved).toBeLessThanOrEqual(before.radius - zone.radius + 1e-9);
      before = { ...zone };
    }
    expect(zone.stage).toBe(zoneStages.length);
    expect(zone.radius).toBeCloseTo(zoneStages[3].radius);
  });

  test("takes life outside the circle, once each second", () => {
    const game = startBattle(repeatable());
    clearField(game);
    Object.assign(game.zone, {
      x: game.player.x,
      z: game.player.z + 40,
      radius: 5,
      stage: zoneStages.length,
    });
    run(game, 2.5);
    expect(isInZone(game.zone, game.player.x, game.player.z)).toBe(false);
    expect([game.hits, game.player.life]).toEqual([2, fullLife - 8]);
  });
});

describe("battle", () => {
  test("starts with fifty bots, all far from the player", () => {
    const game = startBattle(repeatable());
    expect(game.bots).toHaveLength(50);
    const nearest = Math.min(
      ...game.bots.map((bot) => Math.hypot(bot.x - game.player.x, bot.z - game.player.z)),
    );
    expect(nearest).toBeGreaterThan(30);
    expect([game.left, readGun(game).ammo, game.player.life]).toEqual([50, magazine, fullLife]);
  });

  test("walks where the player looks and never through a wall", () => {
    const game = startBattle(repeatable());
    clearField(game);
    const { x, z } = game.player;
    run(game, 1, { ...rest, moveY: 1 });
    expect(game.player.z).toBeLessThan(z - 5);
    expect(game.player.x).toBeCloseTo(x);
    const crate = battleMap.find(({ kind, top }) => kind === "crate" && top > 2);
    if (crate === undefined) throw new Error("The map has no tall crate");
    Object.assign(game.player, { x: crate.x, z: crate.z + 4 });
    run(game, 2, { ...rest, moveY: 1 });
    expect(isClear([crate], game.player.x, game.player.z, 0.44)).toBe(true);
  });

  const countShots = (name: GunName, height: number, heads = Infinity): number => {
    const game = startBattle(repeatable());
    clearField(game);
    const bot = putAhead(game, 0, 8);
    const { x, z } = bot;
    let shots = 0;
    while (bot.life > 0 && shots < 30) {
      Object.assign(bot, { x, z });
      game.guns[0] = loadGun(name, 1);
      game.shootIn = 0;
      aimAt(game, bot, shots < heads ? height : 1.1, { ...rest, isAiming: true });
      stepBattle(game, { ...rest, isFiring: true, isAiming: true }, 0.001, () => 0.5);
      shots += 1;
    }
    return shots;
  };

  test.each([
    ["m416", 20, 16],
    ["groza", 15, 11],
    ["awm", 2, 1],
  ] as const)("%s needs %i bullets, or %i when one hits the head", (name, body, withHead) => {
    expect(countShots(name, 1.1)).toBe(body);
    expect(countShots(name, 1.62, 1)).toBe(withHead);
  });

  test("a bot that falls leaves a cross behind", () => {
    const game = startBattle(repeatable());
    clearField(game);
    const bot = putAhead(game, 0, 10);
    bot.life = 1;
    aimAt(game, bot, 1.1);
    stepBattle(game, { ...rest, isFiring: true, isAiming: true }, 0.001, () => 0.5);
    expect([game.left, game.shotsLanded, game.heads]).toEqual([49, 1, 0]);
    expect(scoreBattle(game)).toBe(100);
    expect(game.loot.slice(0, botCount).filter(({ isThere }) => isThere)).toHaveLength(1);

    const { spare } = readGun(game);
    game.player.life = 50;
    Object.assign(game.player, { x: bot.x, z: bot.z });
    stepBattle(game, rest, frame, repeatable());
    expect(game.player.life).toBe(80);
    expect([game.lootTaken, readGun(game).spare]).toEqual([1, spare + 30]);
    expect(game.loot.slice(0, botCount).some(({ isThere }) => isThere)).toBe(false);
  });

  test("four shots to the head are enough and give more points", () => {
    const game = startBattle(repeatable());
    clearField(game);
    const bot = putAhead(game, 0, 8);
    const { x, z } = bot;
    for (let shot = 0; shot < 4; shot += 1) {
      Object.assign(bot, { x, z });
      game.shootIn = 0;
      aimAt(game, bot, 1.62);
      stepBattle(game, { ...rest, isFiring: true, isAiming: true }, 0.001, () => 0.5);
    }
    expect([bot.life, game.heads, scoreBattle(game)]).toEqual([0, 1, 150]);
  });

  test("a wall between them saves the bot", () => {
    const game = startBattle(repeatable());
    clearField(game);
    const crate = battleMap.find(({ kind, top }) => kind === "crate" && top > 2);
    if (crate === undefined) throw new Error("The map has no tall crate");
    Object.assign(game.player, { x: crate.x, z: crate.z + 6 });
    const bot = putAhead(game, 0, 12);
    aimAt(game, bot, 1.1);
    run(game, 1, { ...rest, isFiring: true });
    expect(bot.life).toBe(fullLife);
    expect(readGun(game).ammo).toBeLessThan(magazine);
  });

  test("reloads by itself when the gun is empty, and on request", () => {
    const game = startBattle(repeatable());
    clearField(game);
    const gun = readGun(game);
    gun.ammo = 1;
    run(game, 0.2, { ...rest, isFiring: true });
    expect(gun.ammo).toBe(0);
    expect(game.reloadFor).toBeGreaterThan(0);
    run(game, 1.6);
    expect([gun.ammo, gun.spare]).toEqual([magazine, 60]);
    reloadGun(game);
    expect(game.reloadFor).toBe(0);
    gun.ammo = 12;
    reloadGun(game);
    expect(game.reloadFor).toBeGreaterThan(0);
  });

  test("stops shooting without bullets, and a house gives more, again and again", () => {
    const game = startBattle(repeatable());
    clearField(game);
    const gun = readGun(game);
    Object.assign(gun, { ammo: 0, spare: 0 });
    run(game, 1, { ...rest, isFiring: true });
    expect([gun.ammo, game.reloadFor]).toEqual([0, 0]);
    Object.assign(game.player, houses[0]);
    run(game, 2);
    expect([gun.ammo, gun.spare]).toEqual([30, 30]);
    run(game, 41);
    expect(game.lootTaken).toBe(2);
  });

  test("carries two guns and changes between them", () => {
    const game = startBattle(repeatable());
    clearField(game);
    expect(game.guns.map(({ name }) => name)).toEqual(["m416"]);
    switchGun(game);
    expect(readGun(game).name).toBe("m416");
    game.guns.push(loadGun("s12k", 3));
    switchGun(game);
    expect([readGun(game).name, game.player.gun]).toEqual(["s12k", "s12k"]);
    run(game, 0.2, { ...rest, isFiring: true });
    expect(readGun(game).ammo).toBe(5);
    switchGun(game, 0);
    switchGun(game, 0);
    expect(readGun(game).name).toBe("m416");
  });

  test("swaps the gun in hand for one on the ground, or takes its bullets", () => {
    const game = startBattle(repeatable());
    clearField(game);
    game.guns.push(loadGun("s12k", 3));
    const ground = game.groundGuns.find(({ isThere }) => isThere);
    if (ground === undefined) throw new Error("There is no gun on the ground");
    ground.gun = loadGun("awm", 2);
    Object.assign(game.player, { x: ground.x, z: ground.z });
    takeGun(game);
    expect(game.guns.map(({ name }) => name)).toEqual(["awm", "s12k"]);
    expect([ground.gun.name, ground.isThere]).toEqual(["m416", true]);

    ground.gun = loadGun("s12k", 2);
    takeGun(game);
    expect(ground.isThere).toBe(false);
    expect(game.guns[1]?.spare).toBe(15 + 15);
  });

  test("the scope opens, zooms step by step and closes", () => {
    const game = startBattle(repeatable());
    clearField(game);
    const zooms = Array.from({ length: 4 }, () => {
      moveScope(game);
      stepBattle(game, rest, 0, repeatable());
      return game.zoom;
    });
    expect(zooms).toEqual([...gunRules.m416.scopes, 1]);

    changeZoom(game, 1);
    stepBattle(game, { ...rest, isAiming: true }, 0, repeatable());
    expect(game.zoom).toBe(gunRules.m416.scopes[1]);
    expect([game.camera.x, game.camera.z]).toEqual([game.player.x, game.player.z]);
  });

  test("the four guns differ: strength, speed and many pellets", () => {
    const { awm, groza, m416, s12k } = gunRules;
    expect(awm.head).toBeGreaterThanOrEqual(fullLife);
    expect(groza.shotEvery).toBeLessThan(m416.shotEvery);
    expect(s12k.pellets).toBe(8);
    expect(s12k.range).toBeLessThan(m416.range);

    const game = startBattle(repeatable());
    clearField(game);
    game.guns[0] = loadGun("awm", 1);
    const bot = putAhead(game, 0, 18);
    bot.life = 50;
    aimAt(game, bot, 1.1, { ...rest, isAiming: true });
    stepBattle(game, { ...rest, isFiring: true, isAiming: true }, 0.001, () => 0.5);
    expect(bot.life).toBe(0);
    const dropped = game.groundGuns[0];
    expect([dropped?.isThere, gunNames.includes(dropped?.gun.name ?? "m416")]).toEqual([
      true,
      true,
    ]);
  });

  test("bots start far from each other", () => {
    const { bots } = startBattle(repeatable());
    const gaps = bots.flatMap((bot, index) =>
      bots.slice(index + 1).map((other) => Math.hypot(bot.x - other.x, bot.z - other.z)),
    );
    expect(gaps.filter((gap) => gap < 13)).toEqual([]);
  });

  test("a bot that sees the player shoots after a moment, until the player falls", () => {
    const game = startBattle(repeatable());
    clearField(game);
    game.clock = 120;
    Object.assign(putAhead(game, 0, 12), { yaw: Math.PI, thinkIn: 0 });
    run(game, readBattleLevel().reaction - 0.2);
    expect(game.hits).toBe(0);
    run(game, 60);
    expect(game.player.life).toBe(0);
    expect([game.isOver, game.isWon]).toEqual([true, false]);
  });

  test("beating the last bot wins and adds the life that is left", () => {
    const game = startBattle(repeatable());
    clearField(game);
    for (const bot of game.bots.slice(1)) bot.life = 0;
    Object.assign(game, { left: 1, clock: 120 });
    const bot = putAhead(game, 0, 8);
    bot.life = 1;
    game.player.life = 60;
    aimAt(game, bot, 1.1);
    stepBattle(game, { ...rest, isFiring: true, isAiming: true }, 0.001, () => 0.5);
    expect([game.isWon, game.isOver]).toEqual([true, false]);
    expect(scoreBattle(game)).toBe(100 + 500 + 300);
    run(game, 2);
    expect(game.isOver).toBe(true);
  });
});

describe("doors, windows and running", () => {
  test("two shots break a closed door, and it stops bullets until then", () => {
    const game = startBattle(repeatable());
    clearField(game);
    const house = houses[0];
    if (house === undefined) throw new Error("The map is empty");
    Object.assign(game.player, { x: house.x, z: house.z + 10, yaw: 0 });
    const index = openings.findIndex(({ opens, side }) => opens === "door" && side === 1);
    const door = game.panes[index];
    if (door === undefined) throw new Error("There is no door");
    for (const hits of [1, 2]) {
      game.shootIn = 0;
      stepBattle(game, { ...rest, isFiring: true, isAiming: true }, 0.001, () => 0.5);
      game.pitch = 0;
      expect(door.hits).toBe(hits);
    }
    expect(isBroken(door)).toBe(true);
  });

  test("a door opens for someone near and closes again", () => {
    const game = startBattle(repeatable());
    clearField(game);
    const index = openings.findIndex(({ opens }) => opens === "door");
    const [door, pane] = [openings[index], game.panes[index]];
    if (door === undefined || pane === undefined) throw new Error("There is no door");
    Object.assign(game.player, { x: door.x, z: door.z + door.side * 2 });
    run(game, 1);
    expect(pane.swing).toBe(1);
    Object.assign(game.player, { z: door.z + door.side * 8 });
    run(game, 1);
    expect(pane.swing).toBe(0);
  });

  test("running goes ahead by itself, twice as fast, and stops on release", () => {
    const game = startBattle(repeatable());
    const walked = (orders: Partial<Orders>): number => {
      clearField(game);
      const { z } = game.player;
      run(game, 1, { ...rest, ...orders });
      return z - game.player.z;
    };
    expect(walked({ isRunning: true })).toBeGreaterThan(walked({ moveY: 1 }) * 1.9);
    expect(walked({})).toBe(0);
  });
});

describe("bots and the circle", () => {
  test.each([7, 99, 1234])("with seed %i, no bot stays outside the last circle", (seed) => {
    const random = repeatable(seed);
    const game = startBattle(random);
    Object.assign(game.player, { x: 500, z: 500 });
    for (let step = 0; step < 320 * 30; step += 1) {
      game.player.life = fullLife;
      Object.assign(game.player, { x: game.zone.x, y: 30, z: game.zone.z });
      stepBattle(game, rest, 1 / 30, random);
    }
    const alive = game.bots.filter(({ life }) => life > 0);
    expect(game.zone.stage).toBe(zoneStages.length);
    expect(alive.filter(({ x, z }) => !isInZone(game.zone, x, z, -1))).toEqual([]);
    expect([game.kills, game.left]).toEqual([0, alive.length]);
    expect(alive.length).toBeLessThan(botCount);
  });
});

describe("floors and the bag", () => {
  test("the stairs lead from the ground to the roof", () => {
    const game = startBattle(repeatable());
    const { player } = game;
    const index = 3;
    const house = houses[index];
    if (house === undefined) throw new Error("The map is empty");
    expect(countStoreys(index)).toBe(4);
    const goTo = (x: number, z: number): void => {
      for (let step = 0; step < 200; step += 1) {
        const [awayX, awayZ] = [x - player.x, z - player.z];
        const share = Math.min(1, 0.1 / Math.max(0.001, Math.hypot(awayX, awayZ)));
        walk(player, awayX * share, awayZ * share, []);
      }
    };
    Object.assign(player, { x: house.x, y: 0, z: house.z });
    for (const { x, side, level } of listStairs(index)) {
      goTo(player.x, house.z - side * 3.5);
      goTo(x, house.z - side * 3.5);
      goTo(x, house.z + side * 3.5);
      expect(player.y).toBeCloseTo((level + 1) * 3);
    }
    goTo(house.x, house.z);
    expect(player.y).toBeCloseTo(12);
    goTo(house.x + 20, house.z);
    expect(player.x).toBeLessThan(house.x + 6);
  });

  test("a level 1 bag holds medkits and drinks, and a better bag holds more", () => {
    const game = startBattle(repeatable());
    clearField(game);
    const find = (kind: string): void => {
      const item = game.supplies.find((supply) => supply.kind === kind && supply.isThere);
      if (item === undefined) throw new Error(`There is no ${kind}`);
      Object.assign(game.player, { x: item.x, y: item.y, z: item.z });
      stepBattle(game, rest, 0, repeatable());
    };
    expect(game.bagLevel).toBe(1);
    find("drink");
    find("medkit");
    expect([game.drinks, game.medkits]).toEqual([1, 1]);
    find("bag");
    expect(game.bagLevel).toBeGreaterThan(1);
    useMedkit(game);
    expect(game.medkits).toBe(1);
    game.player.life = 10;
    useMedkit(game);
    useDrink(game);
    expect([game.player.life, game.medkits, game.drinks]).toEqual([fullLife, 0, 0]);
  });
});

describe("jumping", () => {
  test("only falls from three or four floors hurt", () => {
    expect([3, 6, 9, 12].map(readFallDamage)).toEqual([0, 0, 20, 30]);
  });

  test("a jump goes up and comes down without harm", () => {
    const game = startBattle(repeatable());
    clearField(game);
    jump(game);
    run(game, 0.3);
    expect(game.player.y).toBeGreaterThan(0.9);
    run(game, 1);
    expect([game.player.y, game.isAirborne, game.player.life]).toEqual([0, false, fullLife]);
  });

  test("jumping off a four floor roof costs 30% life", () => {
    const game = startBattle(repeatable());
    clearField(game);
    const house = houses[3];
    if (house === undefined) throw new Error("The map is empty");
    Object.assign(game.player, { x: house.x, y: 12, z: house.z - 3, yaw: 0 });
    jump(game);
    run(game, 2.5, { ...rest, moveY: 1 });
    expect([game.player.y, game.player.life]).toEqual([0, fullLife - 30]);
    expect(game.player.z).toBeLessThan(house.z - 4.5);
  });

  test("a window lets a jump through only when it is broken", () => {
    const game = startBattle(repeatable());
    clearField(game);
    const house = houses[0];
    if (house === undefined) throw new Error("The map is empty");
    const index = openings.findIndex(({ opens, side }) => opens === "window" && side === 1);
    const pane = game.panes[index];
    if (pane === undefined) throw new Error("There is no window");
    const leap = (): number => {
      Object.assign(game.player, { x: house.x + 7.2, y: 0, z: house.z, yaw: Math.PI / 2 });
      run(game, 0.01);
      jump(game);
      run(game, 1, { ...rest, moveY: 1 });
      return game.player.x - house.x;
    };
    expect(leap()).toBeGreaterThan(6);
    pane.hits = 2;
    expect(leap()).toBeLessThan(5);
  });
});

describe("a second life", () => {
  const fall = (game: BattleGame): void => {
    game.player.life = 1;
    Object.assign(game.zone, { x: game.player.x, z: game.player.z + 90, radius: 60 });
    run(game, 1.1);
  };

  test("whoever dies in the first two minutes comes back once, like at the start", () => {
    const game = startBattle(repeatable());
    clearField(game);
    game.guns.push(loadGun("awm", 1));
    Object.assign(game, { bagLevel: 3, medkits: 2 });
    fall(game);
    expect([game.player.life, game.returnIn > 0]).toEqual([0, true]);
    run(game, 4.1);
    expect([game.player.life, game.isOver, game.bagLevel, game.medkits]).toEqual([
      fullLife,
      false,
      1,
      0,
    ]);
    expect(game.guns.map(({ name }) => name)).toEqual(["m416"]);
    expect(isInZone(game.zone, game.player.x, game.player.z)).toBe(true);
    fall(game);
    run(game, 2);
    expect(game.isOver).toBe(true);
  });

  test("a bot comes back too, but not after two minutes", () => {
    for (const [clock, left] of [
      [0, botCount],
      [120, botCount - 1],
    ] as const) {
      const game = startBattle(repeatable());
      clearField(game);
      game.clock = clock;
      const bot = putAhead(game, 0, 10);
      bot.life = 1;
      aimAt(game, bot, 1.1);
      stepBattle(game, { ...rest, isFiring: true, isAiming: true }, 0.001, () => 0.5);
      expect([game.kills, game.left]).toEqual([1, botCount - 1]);
      run(game, 4.2);
      expect(game.left).toBe(left);
    }
  });
});

describe("the land", () => {
  test("the river is deep and slow, and the bridges are dry", () => {
    const middle = (river.from + river.to) / 2;
    expect(bridges.map((at) => readDepth(middle, at))).toEqual(bridges.map(() => 0));
    expect([readDepth(middle, 10), readDepth(0, 10)]).toEqual([1, 0]);
    expect(readPace(middle, 10)).toBeLessThan(readPace(middle, bridges[0] ?? 0));
    const kinds = new Set(battleMap.filter(({ x }) => isDesert(x)).map(({ kind }) => kind));
    expect([kinds.has("cactus"), kinds.has("rock"), kinds.has("pine")]).toEqual([
      true,
      true,
      false,
    ]);
  });

  test("bots fight each other and the kills of the player stay apart", () => {
    const game = startBattle(repeatable());
    clearField(game);
    Object.assign(game.player, { x: -190, z: 110 });
    game.clock = 120;
    const [first, second] = [takeBot(game, 0), takeBot(game, 1)];
    Object.assign(first, { x: 0, z: 110, yaw: Math.PI / 2, thinkIn: 0 });
    Object.assign(second, { x: -12, z: 110, yaw: -Math.PI / 2, thinkIn: 0 });
    run(game, 40);
    expect(Math.min(first.life, second.life)).toBeLessThan(fullLife);
    expect([game.kills, game.hits]).toEqual([0, 0]);
  });
});

describe("on a roof", () => {
  const watch = (edge: number): BattleGame => {
    const game = startBattle(repeatable());
    clearField(game);
    game.clock = 120;
    const roof = 12;
    const place = houses
      .map((house, index) => ({ ...house, index }))
      .filter(({ index }) => countStoreys(index) === 4)
      .flatMap(({ x, z }) => [-1, 1].map((side) => ({ x, z, side })))
      .find(({ x, z, side }) =>
        canSee({ x, y: 1.62, z: z + side * 30 }, { x, y: roof + 1.7, z: z + side * 3.8 }),
      );
    if (place === undefined) throw new Error("No roof can be seen from below");
    const { x, z, side } = place;
    const bot = takeBot(game, 0);
    Object.assign(bot, { x, z: z + side * 30, yaw: side > 0 ? 0 : Math.PI, thinkIn: 0 });
    for (let step = 0; step < 15 * 60; step += 1) {
      Object.assign(game.player, { x, y: roof, z: z + side * edge });
      stepBattle(game, rest, frame, Math.random);
    }
    return game;
  };

  test("a bot on the ground hits somebody who stands at the edge", () => {
    expect(watch(3.8).hits).toBeGreaterThan(0);
  });

  test("but not somebody who stays in the middle", () => {
    expect(watch(0).hits).toBe(0);
  });
});

describe("clever bots", () => {
  const meet = (): { game: BattleGame; bot: Bot } => {
    const game = startBattle(repeatable());
    clearField(game);
    game.clock = 130;
    const bot = putAhead(game, 0, 15);
    Object.assign(bot, { threat: game.player, life: 30, calmFor: 0 });
    return { game, bot };
  };

  test("a hurt bot runs to a spot the shooter cannot see", () => {
    const { game, bot } = meet();
    const crate = battleMap.find(({ kind, top }) => kind === "crate" && top > 2);
    if (crate === undefined) throw new Error("The map has no tall crate");
    Object.assign(game.player, { x: crate.x, z: crate.z + 9 });
    Object.assign(bot, { x: crate.x + crate.halfWidth + 1.5, z: crate.z });
    takeCover(bot, game.zone, readBattleLevel(), () => 0);
    expect(bot.coverFor).toBeGreaterThan(0);
    const shooter = { x: game.player.x, y: 1.62, z: game.player.z };
    expect(canSee(shooter, { x: bot.goalX, y: 1.15, z: bot.goalZ })).toBe(false);
  });

  test("it heals once when nobody has hit it for a while", () => {
    const { bot } = meet();
    restBot(bot, 1);
    expect(bot.life).toBe(30);
    restBot(bot, 2);
    expect([bot.life, bot.medkits]).toEqual([80, 0]);
    bot.life = 30;
    restBot(bot, 5);
    expect(bot.life).toBe(30);
  });
});
