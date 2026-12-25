import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test } from "vitest";

import { renderOnSite } from "@tests/support/render-on-site";

import { Skills } from "./skills";

test("choosing a skill shows where it was used", async () => {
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
        uses: {
          "React.js": [{ kind: "job", name: "Sample company", to: "/experience" }],
          TypeScript: [{ kind: "project", name: "Sample office", to: "/work" }],
          Git: [],
        },
      }}
    />,
  );
  expect(screen.getByRole("link", { name: "Sample bank" })).toHaveAttribute(
    "href",
    "/work/sample-bank",
  );
  expect(screen.getByRole("button", { name: "React.js", pressed: true })).toBeVisible();
  expect(screen.getByRole("link", { name: "Sample company" })).toBeVisible();

  await userEvent.click(screen.getByRole("button", { name: "TypeScript" }));
  expect(screen.getByRole("link", { name: "Sample office" })).toBeVisible();
  expect(screen.queryByRole("link", { name: "Sample company" })).not.toBeInTheDocument();
  expect(screen.queryByRole("button", { name: "Git" })).not.toBeInTheDocument();
});
