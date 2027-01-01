import { cn } from "cn";
import { memo, type ReactElement, type ReactNode } from "react";
import { useTranslation } from "react-i18next";

import { carryLimit } from "@/core/games/battle";
import { type GunName, scopedFrom } from "@/core/games/battle-guns";
import { sharperFrom } from "@/core/games/battle-levels";

import type { BattleStatus } from "../battle-status";
import type { Wish } from "../use-controls";

const gunLabels: Readonly<Record<GunName, string>> = {
  m416: "M416",
  awm: "AWM",
  groza: "Groza",
  s12k: "S12K",
};

export interface BattleHudProps {
  readonly status: BattleStatus;
  readonly onAsk: (wish: Wish) => void;
}

interface OfferButtonProps {
  readonly keyName: string;
  readonly onPress: () => void;
  readonly children: ReactNode;
}

const OfferButton = ({ keyName, onPress, children }: OfferButtonProps): ReactElement => (
  <button
    type="button"
    className="pointer-events-auto rounded-full bg-panel px-5 py-2 font-semibold whitespace-nowrap text-on-panel"
    onClick={onPress}
  >
    {children}
    <kbd className="ml-2 rounded border px-1.5 font-mono text-sm pointer-coarse:hidden">
      {keyName}
    </kbd>
  </button>
);

const BattleHudView = ({ status, onAsk }: BattleHudProps): ReactElement => {
  const { t } = useTranslation("games");
  const { guns, slot, nearGun, zoom, hits, isOutside, isReloading, left, shotsLanded } = status;
  const { lootTaken, lootLife } = status;
  const { nearVehicle, riding, speed, isSprinting, bagLevel, medkits, drinks } = status;
  const room = carryLimit(bagLevel);
  const carried = [
    { wish: "medkit", keyName: "3", count: medkits, most: room.medkit },
    { wish: "drink", keyName: "4", count: drinks, most: room.drink },
  ] as const;
  const rideOffer = riding === undefined ? nearVehicle : "leave";
  const isScoped = zoom >= scopedFrom;
  return (
    <div className="pointer-events-none absolute inset-0 select-none">
      {isScoped && <span data-testid="scope" className="battle-scope absolute inset-0" />}
      {hits > 0 && <span key={`hurt-${hits}`} className="battle-hurt absolute inset-0" />}
      {!isScoped && riding === undefined && (
        <span className="battle-aim absolute top-1/2 left-1/2" />
      )}
      {shotsLanded > 0 && (
        <span
          key={`landed-${shotsLanded}`}
          data-testid="hit-mark"
          className="battle-hit absolute top-1/2 left-1/2"
        />
      )}
      {zoom > 1 && (
        <p className="absolute top-1/2 left-1/2 mt-8 ml-8 rounded-md bg-paper/80 px-2 font-display text-lg font-bold">
          {zoom}×
        </p>
      )}
      <p className="absolute top-3 left-3 rounded-md bg-paper/80 px-3 py-1 font-display text-lg font-bold tabular-nums pointer-coarse:top-28">
        {t("battle.tally", { kills: status.kills, left })}
      </p>
      <div role="status" className="absolute inset-x-3 top-3 grid justify-items-center gap-2">
        {status.shrinkIn > 0 && !isOutside && (
          <p className="rounded-md bg-paper/80 px-2 font-semibold tabular-nums">
            {t("battle.shrink", { seconds: status.shrinkIn })}
          </p>
        )}
        {isOutside && (
          <p className="rounded-full bg-stamp px-4 py-1 text-center font-semibold text-on-stamp">
            {t("battle.outside")}
          </p>
        )}
        {isSprinting && riding === undefined && (
          <p className="rounded-full bg-panel px-4 py-1 font-semibold text-on-panel">
            {t("battle.running")}
          </p>
        )}
        {status.returnIn > 0 && (
          <p className="rounded-full bg-panel px-4 py-1 text-center font-semibold text-on-panel">
            {t("battle.return", { seconds: status.returnIn })}
          </p>
        )}
        {lootTaken > 0 && (
          <p
            key={`loot-${lootTaken}`}
            className="battle-note rounded-full bg-surface px-4 py-1 text-center font-semibold"
          >
            {t(lootLife > 0 ? "battle.botLoot" : "battle.houseLoot", { life: lootLife })}
          </p>
        )}
        {left === sharperFrom && (
          <p className="battle-note rounded-full bg-panel px-4 py-1 text-center font-semibold text-on-panel">
            {t("battle.sharper", { left })}
          </p>
        )}
      </div>
      <div
        className={cn(
          "absolute left-1/2 flex -translate-x-1/2 items-center gap-2",
          riding === undefined
            ? "bottom-1/4 flex-col"
            : "bottom-3 pointer-coarse:top-3 pointer-coarse:bottom-auto",
        )}
      >
        {riding !== undefined && (
          <p className="rounded-lg bg-paper/80 px-3 py-1 font-display text-2xl font-bold whitespace-nowrap tabular-nums">
            {t("battle.speed", { speed })}
          </p>
        )}
        {nearGun !== undefined && (
          <OfferButton
            keyName="F"
            onPress={() => {
              onAsk("take");
            }}
          >
            {t("battle.take", { gun: gunLabels[nearGun] })}
          </OfferButton>
        )}
        {rideOffer !== undefined && (
          <OfferButton
            keyName="E"
            onPress={() => {
              onAsk("ride");
            }}
          >
            {t(`battle.ride.${rideOffer}`)}
          </OfferButton>
        )}
      </div>
      <div
        role="group"
        aria-label={t("battle.bag", { level: bagLevel })}
        className="absolute top-14 right-3 grid justify-items-end gap-1.5"
      >
        <p className="rounded-md bg-paper/80 px-2 font-semibold">
          {t("battle.bag", { level: bagLevel })}
        </p>
        {carried.map(({ wish, keyName, count, most }) => (
          <OfferButton
            key={wish}
            keyName={keyName}
            onPress={() => {
              onAsk(wish);
            }}
          >
            {t(`battle.${wish}`, { total: count, most })}
          </OfferButton>
        ))}
      </div>
      <ul
        aria-label={t("battle.guns")}
        className="absolute bottom-3 left-3 grid gap-1.5 pointer-coarse:top-3 pointer-coarse:bottom-auto"
      >
        {guns.map(({ name, ammo, spare }, index) => (
          <li
            key={name}
            aria-current={index === slot}
            className={cn(
              "flex items-baseline justify-between gap-4 rounded-lg bg-paper/80 px-3 py-1.5",
              index === slot ? "outline-2 outline-engrave" : "opacity-70",
            )}
          >
            <span className="font-semibold">{gunLabels[name]}</span>
            <span className="font-display text-xl leading-none font-bold tabular-nums">
              {index === slot && isReloading ? t("battle.reloading") : `${ammo} / ${spare}`}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
};

export const BattleHud = memo(BattleHudView);
