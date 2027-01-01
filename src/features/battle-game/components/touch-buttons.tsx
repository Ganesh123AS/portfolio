import {
  ArrowLeftRight,
  ArrowUp,
  ChevronsUp,
  Crosshair,
  type LucideIcon,
  RotateCw,
  ScanSearch,
} from "lucide-react";
import { memo, type ReactElement } from "react";
import { useTranslation } from "react-i18next";

import type { Wish } from "../use-controls";

export interface TouchButtonsProps {
  readonly onFire: (isFiring: boolean) => void;
  readonly onRun: (isRunning: boolean) => void;
  readonly onAsk: (wish: Wish) => void;
}

interface SmallButton {
  readonly wish: "reload" | "switch" | "jump";
  readonly icon: LucideIcon;
  readonly place: string;
}

const smallButtons: readonly SmallButton[] = [
  { wish: "reload", icon: RotateCw, place: "right-28 bottom-4" },
  { wish: "switch", icon: ArrowLeftRight, place: "right-8 bottom-28" },
  { wish: "jump", icon: ArrowUp, place: "right-44 bottom-4" },
];

const TouchButtonsView = ({ onFire, onRun, onAsk }: TouchButtonsProps): ReactElement => {
  const { t } = useTranslation("games");
  const stop = (): void => {
    onFire(false);
  };
  const walk = (): void => {
    onRun(false);
  };
  return (
    <>
      <button
        type="button"
        aria-label={t("battle.scope")}
        aria-keyshortcuts="O"
        className="absolute right-3 bottom-54 flex h-12 touch-none items-center gap-2 rounded-full border-2 bg-surface/85 px-3 max-sm:bottom-42 pointer-coarse:right-24 pointer-coarse:bottom-20"
        onClick={() => {
          onAsk("scope");
        }}
      >
        <ScanSearch aria-hidden="true" className="size-6" />
        <kbd aria-hidden="true" className="font-mono text-sm pointer-coarse:hidden">
          O
        </kbd>
      </button>
      <div className="hidden pointer-coarse:block">
        <span className="pointer-events-none absolute bottom-5 left-5 grid size-24 place-items-center rounded-full border-2 border-ink-soft opacity-60">
          <span className="size-9 rounded-full bg-ink-soft" />
        </span>
        <button
          type="button"
          aria-label={t("battle.fire")}
          className="absolute right-4 bottom-4 grid size-20 touch-none place-items-center rounded-full bg-panel/85 text-on-panel"
          onPointerDown={() => {
            onFire(true);
          }}
          onPointerUp={stop}
          onPointerCancel={stop}
        >
          <Crosshair aria-hidden="true" className="size-9" />
        </button>
        <button
          type="button"
          aria-label={t("battle.run")}
          className="absolute bottom-9 left-34 grid size-16 touch-none place-items-center rounded-full border-2 bg-surface/85"
          onPointerDown={() => {
            onRun(true);
          }}
          onPointerUp={walk}
          onPointerCancel={walk}
        >
          <ChevronsUp aria-hidden="true" className="size-8" />
        </button>
        {smallButtons.map(({ wish, icon: Icon, place }) => (
          <button
            key={wish}
            type="button"
            aria-label={t(`battle.${wish}`)}
            className={`absolute grid size-12 touch-none place-items-center rounded-full border-2 bg-surface/85 ${place}`}
            onClick={() => {
              onAsk(wish);
            }}
          >
            <Icon aria-hidden="true" className="size-6" />
          </button>
        ))}
      </div>
    </>
  );
};

export const TouchButtons = memo(TouchButtonsView);
