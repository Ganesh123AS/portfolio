import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";

import { renderOnSite } from "@tests/support/render-on-site";

import { shortcuts } from "../shortcuts";
import { ShortcutList } from "./shortcut-list";

test("lists every shortcut and can switch them off", async () => {
  const onToggle = vi.fn<(isOn: boolean) => void>();
  renderOnSite(<ShortcutList isOn onToggle={onToggle} />);
  expect(screen.getAllByRole("term").map((term) => term.textContent)).toEqual(
    shortcuts.map(({ key }) => key.toUpperCase()),
  );
  await userEvent.click(screen.getByRole("switch", { name: "Use shortcuts" }));
  expect(onToggle).toHaveBeenCalledExactlyOnceWith(false);
});
