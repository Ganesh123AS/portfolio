import { fireEvent, screen } from "@testing-library/react";
import { expect, test, vi } from "vitest";

import { renderOnSite } from "@tests/support/render-on-site";

import type { Wish } from "../use-controls";
import { TouchButtons } from "./touch-buttons";

test("fires while the button is held; reloads, zooms and changes guns on a tap", () => {
  const onFire = vi.fn<(isFiring: boolean) => void>();
  const onAsk = vi.fn<(wish: Wish) => void>();
  renderOnSite(<TouchButtons onFire={onFire} onAsk={onAsk} />);
  const fire = screen.getByRole("button", { name: "Fire" });
  fireEvent.pointerDown(fire);
  expect(onFire).toHaveBeenLastCalledWith(true);
  fireEvent.pointerUp(fire);
  expect(onFire).toHaveBeenLastCalledWith(false);
  for (const name of ["Reload", "Scope and zoom", "Switch gun"]) {
    fireEvent.click(screen.getByRole("button", { name }));
  }
  expect(onAsk.mock.calls).toEqual([["reload"], ["scope"], ["switch"]]);
});
