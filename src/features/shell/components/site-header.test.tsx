import { screen, within } from "@testing-library/react";
import { expect, test } from "vitest";

import { renderOnSite } from "@tests/support/render-on-site";

import { SiteHeader } from "./site-header";

const readMenu = (name: string): (string | null)[][] => {
  const links = within(screen.getByRole("navigation", { name })).getAllByRole("link");
  return links.map((link) => [link.textContent, link.getAttribute("href")]);
};

test("each menu item leads to its own page", () => {
  renderOnSite(<SiteHeader />);
  expect(readMenu("Main")).toEqual([
    ["Home", "/"],
    ["Work", "/work"],
    ["Lab", "/lab"],
    ["Games", "/games"],
    ["Experience", "/experience"],
    ["Skills", "/skills"],
    ["Contact", "/contact"],
  ]);
});

test("marks the current page only", () => {
  renderOnSite(<SiteHeader />, { path: "/skills" });
  const current = screen
    .getAllByRole("link")
    .filter((link) => link.getAttribute("aria-current") === "page");
  expect(current.map((link) => link.textContent)).toEqual(["Skills"]);
});

test("translates the menu but not the name", () => {
  renderOnSite(<SiteHeader />, { path: "/work", locale: "ne" });
  expect(readMenu("मुख्य मेनु")[1]).toEqual(["काम", "/work"]);
  expect(screen.getByRole("link", { name: "Ganesh Bhatt" })).toHaveAttribute("href", "/");
});
