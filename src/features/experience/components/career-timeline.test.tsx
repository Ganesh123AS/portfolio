import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test } from "vitest";

import { currentJob } from "@tests/support/fixtures";
import { renderOnSite } from "@tests/support/render-on-site";

import { CareerTimeline } from "./career-timeline";

test("shows the newest job first and changes with the arrow keys", async () => {
  renderOnSite(
    <CareerTimeline
      jobs={[
        currentJob,
        { ...currentJob, company: "Earlier company", start: "2024-01", end: "2025-04" },
      ]}
    />,
  );
  expect(screen.getByRole("heading", { name: "Sample company" })).toBeVisible();
  await userEvent.click(screen.getByRole("tab", { name: "Sample company" }));
  await userEvent.keyboard("{ArrowDown}");
  expect(screen.getByRole("tab", { name: "Earlier company", selected: true })).toHaveFocus();
  expect(screen.getByRole("heading", { name: "Earlier company" })).toBeVisible();
  expect(screen.queryByRole("heading", { name: "Sample company" })).not.toBeInTheDocument();
});
