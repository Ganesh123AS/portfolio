import { screen } from "@testing-library/react";
import { expect, test } from "vitest";

import { renderOnSite } from "@tests/support/render-on-site";

import { Lab } from "./lab";

test("links each demo and says what it proves", () => {
  renderOnSite(
    <Lab
      id="lab"
      content={{
        heading: "Try it yourself",
        intro: "Small demos.",
        demos: [{ slug: "sample-demo", name: "Sample demo", proves: "That it works." }],
      }}
    />,
  );
  const link = screen.getByRole("link", { name: /Sample demo/ });
  expect(link).toHaveAttribute("href", "/lab/sample-demo");
  expect(link).toHaveTextContent("That it works.");
});
