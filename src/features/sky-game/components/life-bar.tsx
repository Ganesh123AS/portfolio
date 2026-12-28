import { cn } from "cn";
import { memo, type ReactElement } from "react";
import { useTranslation } from "react-i18next";

import { fullLife, type LifeState, readLifeState } from "@/core/games/sky-runner";

const fills: Readonly<Record<LifeState, string>> = {
  good: "bg-panel",
  low: "bg-caution",
  critical: "bg-stamp",
};

export interface LifeBarProps {
  readonly life: number;
  readonly hits: number;
  readonly damage: number;
}

const LifeBarView = ({ life, hits, damage }: LifeBarProps): ReactElement => {
  const { t } = useTranslation("games");
  return (
    <div className="relative z-20 mb-3 flex items-center gap-3">
      <span className="font-semibold">{t("sky.life")}</span>
      <div
        role="meter"
        aria-label={t("sky.life")}
        aria-valuemin={0}
        aria-valuemax={fullLife}
        aria-valuenow={life}
        className="h-4 grow overflow-hidden rounded-full bg-line"
      >
        <div
          className={cn(
            "size-full origin-left rounded-full motion-safe:transition-transform motion-safe:duration-300",
            fills[readLifeState(life)],
          )}
          style={{ transform: `scaleX(${life / fullLife})` }}
        />
      </div>
      <span className="w-14 text-right font-display text-xl leading-none font-bold tabular-nums">
        {life}%
      </span>
      {hits > 0 && (
        <span
          key={hits}
          className="damage-note pointer-events-none origin-top-right absolute top-full right-0 mt-2 rounded-full bg-stamp px-3 py-1 font-display text-lg font-bold text-on-stamp"
        >
          −{damage}%
        </span>
      )}
    </div>
  );
};

export const LifeBar = memo(LifeBarView);
