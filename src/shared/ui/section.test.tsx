import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";

import { Section } from "./section";

test("is a region named by its heading", () => {
  render(
    <Section id="tools" heading="What I work with" intro="A short intro.">
      <p>Content</p>
    </Section>,
  );
  const region = screen.getByRole("region", { name: "What I work with" });
  expect(region).toHaveAttribute("id", "tools");
  expect(region).toHaveTextContent("What I work withA short intro.Content");
});

test("needs no intro", () => {
  render(
    <Section id="tools" heading="What I work with">
      <span>Content</span>
    </Section>,
  );
  expect(screen.queryByRole("paragraph")).not.toBeInTheDocument();
});
