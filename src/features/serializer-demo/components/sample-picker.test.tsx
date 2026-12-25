import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";

import { renderOnSite } from "@tests/support/render-on-site";

import type { SampleName } from "../samples";
import { SamplePicker } from "./sample-picker";

test("shows each value as code and reports the change", async () => {
  const onToggle = vi.fn<(name: SampleName, isChosen: boolean) => void>();
  renderOnSite(
    <SamplePicker
      title="Values"
      names={["average", "change"]}
      chosen={["average"]}
      onToggle={onToggle}
    />,
  );
  expect(screen.getByRole("group", { name: "Values" })).toBeVisible();
  await userEvent.click(screen.getByRole("checkbox", { name: "average: NaN" }));
  expect(onToggle).toHaveBeenLastCalledWith("average", false);
  await userEvent.click(screen.getByRole("checkbox", { name: "change: -0" }));
  expect(onToggle).toHaveBeenLastCalledWith("change", true);
});
