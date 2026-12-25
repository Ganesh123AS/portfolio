import { screen } from "@testing-library/react";
import { expect, test } from "vitest";

import { renderOnSite } from "@tests/support/render-on-site";

import { Skills } from "./skills";

test("groups the tools and links to the work that shows them", () => {
  renderOnSite(
    <Skills
      id="tools"
      content={{
        heading: "What I work with",
        groups: [
          {
            name: "Core",
            items: ["React.js", "TypeScript"],
            proof: { label: "Sample bank", to: "/work/sample-bank" },
          },
          { name: "Tooling", items: ["Git"] },
        ],
      }}
    />,
  );
  expect(screen.getByText("React.js, TypeScript")).toBeVisible();
  expect(screen.getByText("Tooling")).toBeVisible();
  const links = screen.getAllByRole("link");
  expect(links).toHaveLength(1);
  expect(links[0]).toHaveAttribute("href", "/work/sample-bank");
});
