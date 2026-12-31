import { fireEvent, screen } from "@testing-library/react";
import { expect, test, vi } from "vitest";

import { setReducedMotion } from "@tests/support/browser";
import { controlFrames } from "@tests/support/frames";
import { renderOnSite } from "@tests/support/render-on-site";

import { LivingHeadline } from "./living-headline";

const letters = (container: HTMLElement): HTMLElement[] => [
  ...container.querySelectorAll<HTMLElement>("[data-letter]"),
];

test("reads as one sentence, while its letters follow the pointer", () => {
  const frames = controlFrames();
  const { container } = renderOnSite(<LivingHeadline id="title" text="I build" />);
  const heading = screen.getByRole("heading", { level: 1, name: "I build" });
  const first = letters(container)[0];
  if (first === undefined) throw new Error("No letters");
  const measure = vi.spyOn(first, "getBoundingClientRect");
  fireEvent.pointerMove(heading, { clientX: 500, clientY: 500 });
  fireEvent.pointerMove(heading, { clientX: 0, clientY: 0 });
  expect(first.style.fontWeight).toBe("");
  frames.run(1);
  expect(first.style.fontWeight).toBe("180");
  fireEvent.pointerMove(heading, { clientX: 500, clientY: 500 });
  frames.run(1);
  expect(first.style.fontWeight).toBe("750");
  expect(measure).toHaveBeenCalledOnce();
  fireEvent.pointerLeave(heading);
  expect(letters(container)[0]?.style.fontWeight).toBe("");
});

test("holds its text once, so search engines do not read it twice", () => {
  renderOnSite(<LivingHeadline id="title" text="I build" />);
  expect(screen.getByRole("heading", { level: 1 }).textContent.trim()).toBe("I build");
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
