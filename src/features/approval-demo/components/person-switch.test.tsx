import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";

import { renderOnSite } from "@tests/support/render-on-site";

import type { Person } from "@/core/approval/approval";

import { PersonSwitch } from "./person-switch";

test("is one choice between two people", async () => {
  const onSwitch = vi.fn<(person: Person) => void>();
  renderOnSite(<PersonSwitch person="asha" onSwitch={onSwitch} />);
  expect(screen.getByRole("group", { name: "You are working as" })).toBeVisible();
  expect(screen.getByRole("radio", { name: "Asha" })).toBeChecked();
  await userEvent.click(screen.getByRole("radio", { name: "Bikash" }));
  expect(onSwitch).toHaveBeenCalledExactlyOnceWith("bikash");
});
