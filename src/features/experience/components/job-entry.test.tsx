import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test } from "vitest";

import { currentJob } from "@tests/support/fixtures";
import { renderOnSite } from "@tests/support/render-on-site";

import { JobEntry } from "./job-entry";

test("shows three points and opens the rest on request", async () => {
  renderOnSite(<JobEntry job={currentJob} />);
  expect(screen.getByText("Apr 2025 to present")).toBeVisible();
  expect(screen.getByText("Third point")).toBeVisible();
  expect(screen.getByText("Fourth point")).not.toBeVisible();

  await userEvent.click(screen.getByRole("button", { name: /Show 2 more/ }));
  expect(screen.getByText("Fourth point")).toBeVisible();

  await userEvent.click(screen.getByRole("button", { name: /Show less/ }));
  expect(screen.getByText("Fourth point")).not.toBeVisible();
});

test("has no button when nothing is hidden", () => {
  renderOnSite(<JobEntry job={{ ...currentJob, points: ["Only point"] }} />);
  expect(screen.queryByRole("button")).not.toBeInTheDocument();
});

test("writes dates and numbers in Nepali", () => {
  renderOnSite(<JobEntry job={currentJob} />, "/ne");
  expect(screen.getByRole("button", { name: /थप २ देखाउनुहोस्/ })).toBeVisible();
  expect(screen.getByText(/२०२५/)).toBeVisible();
});
