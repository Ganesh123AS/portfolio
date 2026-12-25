import { screen } from "@testing-library/react";
import { expect, test } from "vitest";

import { renderOnSite } from "@tests/support/render-on-site";

import { AuditTrail } from "./audit-trail";

test("says that nothing has happened yet", () => {
  renderOnSite(<AuditTrail entries={[]} />);
  expect(screen.getByText(/Nothing has happened yet/)).toBeVisible();
  expect(screen.queryByRole("list")).not.toBeInTheDocument();
});

test("names who did what, with the values and the reason", () => {
  const changes = [{ field: "interestRate", from: "8.5", to: "9" }];
  renderOnSite(
    <AuditTrail
      entries={[
        { id: 2, by: "bikash", event: "rejected", changes, reason: "Too high" },
        { id: 1, by: "asha", event: "proposed", changes },
      ]}
    />,
  );
  expect(screen.getByText("Bikash rejected")).toBeVisible();
  expect(screen.getByText("“Too high”")).toBeVisible();
  expect(screen.getByText("Asha asked for approval")).toBeVisible();
  expect(screen.getAllByText("Interest rate (% a year): 8.5 to 9")).toHaveLength(2);
});
