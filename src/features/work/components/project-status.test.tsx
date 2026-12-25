import { screen } from "@testing-library/react";
import { expect, test } from "vitest";

import { renderOnSite } from "@tests/support/render-on-site";

import { ProjectStatus } from "./project-status";

test.each([
  ["public-code", "Public code"],
  ["in-development", "Public code, in development"],
  ["private-work", "Private work"],
  ["live-site", "Live website"],
] as const)("%s is written out as %s", (status, label) => {
  renderOnSite(<ProjectStatus status={status} />);
  expect(screen.getByText(label)).toBeVisible();
});
