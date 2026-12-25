import { screen } from "@testing-library/react";
import { expect, test } from "vitest";

import { renderSite } from "@tests/support/render-site";

test("an unknown address shows a way back", async () => {
  await renderSite("/nothing");
  expect(await screen.findByRole("link", { name: "Go to the home page" })).toHaveAttribute(
    "href",
    "/",
  );
});
