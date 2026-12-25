import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";

import { renderOnSite } from "@tests/support/render-on-site";

import { CommandMenu } from "./command-menu";

test("finds a page by typing and opens it with Enter", async () => {
  const onClose = vi.fn();
  renderOnSite(<CommandMenu onClose={onClose} />, { locale: "ne" });
  await userEvent.type(screen.getByRole("combobox"), "सीप{Enter}");
  expect(screen.getByTestId("path")).toHaveTextContent("/skills");
  expect(onClose).toHaveBeenCalledOnce();
});

test("moves with the arrow keys and wraps around", async () => {
  renderOnSite(<CommandMenu onClose={vi.fn()} />);
  await userEvent.type(screen.getByRole("combobox"), "{ArrowUp}");
  expect(screen.getByRole("option", { selected: true })).toHaveTextContent("Switch to Nepali");
  await userEvent.keyboard("{ArrowDown}");
  expect(screen.getByRole("option", { selected: true })).toHaveTextContent("Home");
});

test("changes the theme", async () => {
  renderOnSite(<CommandMenu onClose={vi.fn()} />);
  await userEvent.click(screen.getByRole("option", { name: "Switch to light theme" }));
  expect(document.documentElement).toHaveAttribute("data-theme", "light");
});

test("changes the language and stays on the page", async () => {
  renderOnSite(<CommandMenu onClose={vi.fn()} />, { path: "/work" });
  await userEvent.click(screen.getByRole("option", { name: "Switch to Nepali" }));
  expect(document.documentElement).toHaveAttribute("lang", "ne");
  expect(screen.getByTestId("path")).toHaveTextContent("/work");
});

test("says so when nothing matches", async () => {
  renderOnSite(<CommandMenu onClose={vi.fn()} />);
  await userEvent.type(screen.getByRole("combobox"), "zzz");
  expect(screen.getByRole("status")).toHaveTextContent("Nothing found");
});
