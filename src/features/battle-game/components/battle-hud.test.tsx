import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";

import { loadGun } from "@/core/games/battle-guns";
import { renderOnSite } from "@tests/support/render-on-site";

import { type BattleStatus, newStatus } from "../battle-status";
import type { Wish } from "../use-controls";
import { BattleHud } from "./battle-hud";

const show = (change: Partial<BattleStatus> = {}, onAsk = vi.fn<(wish: Wish) => void>()): void => {
  renderOnSite(<BattleHud status={{ ...newStatus, ...change }} onAsk={onAsk} />);
};

test("shows both guns, the one in hand and its bullets", () => {
  show({ guns: [loadGun("awm", 2), loadGun("groza", 3)], slot: 1 });
  const guns = screen.getAllByRole("listitem");
  expect(guns.map(({ textContent }) => textContent)).toEqual(["AWM5 / 10", "Groza30 / 90"]);
  expect(guns[1]).toHaveAttribute("aria-current", "true");
  expect(screen.getByRole("status")).toBeEmptyDOMElement();
  expect(screen.queryByTestId("hit-mark")).not.toBeInTheDocument();
});

test("marks a hit, warns outside the circle and says when bots get sharper", () => {
  show({ shotsLanded: 3, isReloading: true, isOutside: true, left: 10 });
  expect(screen.getByTestId("hit-mark")).toBeInTheDocument();
  expect(screen.getByText("Reloading")).toBeInTheDocument();
  expect(screen.getByText("Get back inside the circle")).toBeInTheDocument();
  expect(screen.getByText("10 left. They are sharper now")).toBeInTheDocument();
});

test.each([
  [30, "Bullets for both guns, +30% life"],
  [0, "Bullets for both guns"],
])("says what the last loot gave with %i life", (lootLife, text) => {
  show({ lootTaken: 1, lootLife });
  expect(screen.getByText(text)).toBeInTheDocument();
});

test("looks through a scope from three times zoom", () => {
  show({ zoom: 1.6 });
  expect(screen.queryByTestId("scope")).not.toBeInTheDocument();
  show({ zoom: 8 });
  expect(screen.getByTestId("scope")).toBeInTheDocument();
  expect(screen.getByText("8×")).toBeInTheDocument();
});

test("offers the gun on the ground", async () => {
  const onAsk = vi.fn<(wish: Wish) => void>();
  show({ nearGun: "awm" }, onAsk);
  await userEvent.click(screen.getByRole("button", { name: /Take AWM/ }));
  expect(onAsk).toHaveBeenCalledWith("take");
});

test("offers a vehicle, then shows its speed and how to get off", async () => {
  const onAsk = vi.fn<(wish: Wish) => void>();
  show({ nearVehicle: "car" }, onAsk);
  await userEvent.click(screen.getByRole("button", { name: /Drive the car/ }));
  expect(onAsk).toHaveBeenCalledWith("ride");
  show({ riding: "bicycle", speed: 32 }, onAsk);
  expect(screen.getByText("32 km/h")).toBeInTheDocument();
  expect(screen.getByRole("button", { name: /Get off/ })).toBeInTheDocument();
});

test("shows the kills, who is left and when the circle shrinks", () => {
  show({ kills: 3, left: 41, shrinkIn: 12 });
  expect(screen.getByText("Killed 3 · Left 41")).toBeInTheDocument();
  expect(screen.getByText("Circle shrinks in 12")).toBeInTheDocument();
});
