import { screen } from "@testing-library/react";
import { expect, test } from "vitest";

import { renderOnSite } from "@tests/support/render-on-site";

import { transactionStatuses } from "@/core/transactions/transactions";

import { StatusLabel } from "./status-label";

test("writes every status in words", () => {
  renderOnSite(
    <ul>
      {transactionStatuses.map((status) => (
        <li key={status}>
          <StatusLabel status={status} />
        </li>
      ))}
    </ul>,
  );
  const labels = screen.getAllByRole("listitem").map((item) => item.textContent);
  expect(labels).toEqual(["Created", "Processing", "Paid", "Failed"]);
});
