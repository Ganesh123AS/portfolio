import { screen } from "@testing-library/react";
import { expect, test } from "vitest";

import { currentJob } from "@tests/support/fixtures";
import { renderOnSite } from "@tests/support/render-on-site";

import { JobEntry } from "./job-entry";

test("shows the dates, every point and the tools", () => {
  renderOnSite(<JobEntry job={currentJob} />);
  expect(screen.getByText("Apr 2025 to present")).toBeVisible();
  for (const text of [...currentJob.points, ...currentJob.stack]) {
    expect(screen.getByText(text)).toBeVisible();
  }
});

test("writes dates in Nepali", () => {
  renderOnSite(<JobEntry job={currentJob} />, { locale: "ne" });
  expect(screen.getByText(/२०२५/)).toBeVisible();
});
