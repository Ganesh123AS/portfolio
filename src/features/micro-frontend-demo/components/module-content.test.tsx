import { screen } from "@testing-library/react";
import { expect, test, vi } from "vitest";

import { renderOnSite } from "@tests/support/render-on-site";

import { StatementModule } from "../modules/statement-module";
import { ModuleContent } from "./module-content";

const onCrash = vi.fn<() => void>();
const onChooseAccount = vi.fn<() => void>();

test("shows the module, or reports its crash", () => {
  vi.spyOn(console, "error").mockReturnValue();
  const shared = {
    component: StatementModule,
    account: "savings",
    onChooseAccount,
    onCrash,
  } as const;
  const { unmount } = renderOnSite(<ModuleContent {...shared} mustCrash={false} />);
  expect(screen.getByText("Savings account")).toBeVisible();
  expect(onCrash).not.toHaveBeenCalled();
  unmount();
  renderOnSite(<ModuleContent {...shared} mustCrash />);
  expect(screen.queryByText("Savings account")).not.toBeInTheDocument();
  expect(onCrash).toHaveBeenCalledOnce();
});
