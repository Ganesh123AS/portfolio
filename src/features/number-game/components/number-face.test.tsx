import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";

import { NumberFace } from "./number-face";

test("every number has its own colour", () => {
  const values = Array.from({ length: 11 }, (_, step) => 2 ** (step + 1));
  render(values.map((value) => <NumberFace key={value} value={value} />));
  const fills = values.map((value) =>
    screen.getByText(String(value)).style.getPropertyValue("--tile"),
  );
  expect(new Set(fills).size).toBe(values.length);
});
