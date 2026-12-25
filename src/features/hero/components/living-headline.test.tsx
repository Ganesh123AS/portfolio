import { fireEvent, screen } from "@testing-library/react";
import { expect, test } from "vitest";

import { setReducedMotion } from "@tests/support/browser";
import { renderOnSite } from "@tests/support/render-on-site";

import { LivingHeadline } from "./living-headline";

const letters = (container: HTMLElement): HTMLElement[] => [
  ...container.querySelectorAll<HTMLElement>("[data-letter]"),
];

test("reads as one sentence, while its letters follow the pointer", () => {
  const { container } = renderOnSite(<LivingHeadline id="title" text="I build" />);
  const heading = screen.getByRole("heading", { level: 1, name: "I build" });
  fireEvent.pointerMove(heading, { clientX: 0, clientY: 0 });
  expect(letters(container)[0]?.style.fontWeight).toBe("180");
  fireEvent.pointerLeave(heading);
  expect(letters(container)[0]?.style.fontWeight).toBe("");
});

test("stays still with reduced motion", () => {
  setReducedMotion(true);
  const { container } = renderOnSite(<LivingHeadline id="title" text="I build" />);
  fireEvent.pointerMove(screen.getByRole("heading"), { clientX: 0, clientY: 0 });
  expect(letters(container)[0]?.style.fontWeight).toBe("");
});

test("keeps Nepali words whole, because their letters join", () => {
  const { container } = renderOnSite(<LivingHeadline id="title" text="म बनाउँछु" />, {
    locale: "ne",
  });
  expect(letters(container)).toHaveLength(0);
});
