import { fireEvent, screen, waitFor } from "@testing-library/react";
import { expect, test, vi } from "vitest";

import { endAnimation } from "@tests/support/frames";
import { renderOnSite } from "@tests/support/render-on-site";

import { NumberMerge } from "./number-merge";

const column = (number: number): HTMLElement =>
  screen.getByRole("button", { name: new RegExp(`in column ${number}\\.`) });
const score = (): string => screen.getByText("Score").nextElementSibling?.textContent ?? "";
const settled = async (drops: number): Promise<void> => {
  await waitFor(() => {
    expect(document.querySelectorAll(".tile-fall")).toHaveLength(1);
  });
  expect(drops).toBeGreaterThan(0);
};

test("a tap drops the number in that column, and equal numbers join and score", async () => {
  vi.spyOn(Math, "random").mockReturnValue(0);
  renderOnSite(<NumberMerge />);
  fireEvent.click(column(1));
  expect(column(1)).toHaveAccessibleName(/0 numbers there/);

  fireEvent.click(screen.getByRole("button", { name: "Play" }));
  fireEvent.click(column(1));
  await settled(1);
  expect(column(1)).toHaveAccessibleName(/1 numbers there/);
  fireEvent.click(column(1));
  await settled(2);
  expect(column(1)).toHaveAccessibleName(/1 numbers there/);
  expect(score()).toBe("4");
});

test("the arrow keys aim and drop, and a number that is left alone lands by itself", async () => {
  vi.spyOn(Math, "random").mockReturnValue(0);
  renderOnSite(<NumberMerge />);
  fireEvent.click(screen.getByRole("button", { name: "Play" }));
  fireEvent.keyDown(window, { code: "ArrowRight" });
  fireEvent.keyDown(window, { code: "ArrowDown" });
  await settled(1);
  expect(column(4)).toHaveAccessibleName(/1 numbers there/);

  fireEvent.keyDown(window, { code: "ArrowLeft" });
  fireEvent.keyDown(window, { code: "ArrowLeft" });
  const falling = document.querySelector(".tile-fall");
  if (falling) endAnimation(falling);
  await settled(2);
  expect(column(2)).toHaveAccessibleName(/1 numbers there/);
});

test("a bonus joins any two chosen numbers", async () => {
  const values = [0, 0.4, 0.9, 0, 0.4, 0.9, 0, 0.4, 0.9];
  let turn = 0;
  vi.spyOn(Math, "random").mockImplementation(() => values[turn++ % values.length] ?? 0);
  renderOnSite(<NumberMerge />);
  fireEvent.click(screen.getByRole("button", { name: "Play" }));
  expect(screen.getByRole("button", { name: "Bonus 0" })).toBeDisabled();
  for (let drop = 1; drop <= 6; drop += 1) {
    fireEvent.click(column(drop <= 3 ? 1 : 3));
    await settled(drop);
  }
  fireEvent.click(screen.getByRole("button", { name: "Bonus 1" }));
  expect(screen.getByText("Choose the first number")).toBeVisible();
  fireEvent.click(screen.getByRole("button", { name: "2 in column 1, row 1" }));
  expect(screen.getByText("Choose the second number")).toBeVisible();
  fireEvent.click(screen.getByRole("button", { name: "8 in column 3, row 3" }));
  await settled(7);
  expect(score()).toBe("16");
  expect(screen.getByRole("button", { name: "Bonus 0" })).toBeDisabled();
});
