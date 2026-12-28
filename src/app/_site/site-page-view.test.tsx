import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test } from "vitest";

import { renderSite } from "@tests/support/render-site";

test("each menu item opens its own page with a title and a description", async () => {
  await renderSite("/");
  const titles = new Set<string>();
  for (const name of ["Work", "Lab", "Games", "Experience", "Skills", "Contact"]) {
    const menu = await screen.findByRole("navigation", { name: "Main" });
    await userEvent.click(within(menu).getByRole("link", { name }));
    const title = await screen.findByRole("heading", { level: 1, name });
    expect(title.nextElementSibling).not.toBeEmptyDOMElement();
    expect(document.title).toContain("Ganesh Bhatt");
    titles.add(document.title);
  }
  expect(titles.size).toBe(6);
});

test("a page opens in the remembered language", async () => {
  await renderSite("/skills", "ne");
  expect(await screen.findByRole("heading", { level: 1, name: "सीप" })).toBeVisible();
});
