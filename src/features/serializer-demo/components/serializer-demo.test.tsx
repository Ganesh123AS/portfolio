import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test } from "vitest";

import { renderOnSite } from "@tests/support/render-on-site";

import { SerializerDemo } from "./serializer-demo";

test("one BigInt stops JSON, while delite-stringify keeps every value", async () => {
  renderOnSite(<SerializerDemo />);
  expect(screen.getByText("Lost")).toBeVisible();
  expect(screen.getAllByText("Same")).toHaveLength(5);
  await userEvent.click(screen.getByRole("checkbox", { name: /reference/ }));
  expect(screen.getAllByText("Failed")).toHaveLength(6);
  expect(screen.getAllByText("Same")).toHaveLength(6);
});

test("shows where delite-stringify fails too", async () => {
  renderOnSite(<SerializerDemo />);
  await userEvent.click(screen.getByRole("checkbox", { name: /sameDay/ }));
  expect(screen.getByText(/cannot be read back/)).toBeVisible();
});

test("asks for a value when none is chosen", async () => {
  renderOnSite(<SerializerDemo />);
  for (const box of screen.getAllByRole("checkbox", { checked: true })) await userEvent.click(box);
  expect(screen.getByText("Choose at least one value.")).toBeVisible();
});
