import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";

import { renderOnSite } from "@tests/support/render-on-site";

import type { AccountId } from "../accounts";
import { AccountsModule } from "./accounts-module";

test("tells the shell which account was chosen", async () => {
  const onChooseAccount = vi.fn<(account: AccountId) => void>();
  renderOnSite(<AccountsModule account="savings" onChooseAccount={onChooseAccount} />);
  expect(screen.getByRole("radio", { name: /Savings account.*NPR 45,500/ })).toBeChecked();
  await userEvent.click(screen.getByRole("radio", { name: /Current account/ }));
  expect(onChooseAccount).toHaveBeenCalledExactlyOnceWith("current");
});
