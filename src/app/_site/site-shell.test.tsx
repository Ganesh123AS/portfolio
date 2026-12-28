import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test } from "vitest";

import { renderSite } from "@tests/support/render-site";

test("every page has a skip link, a header, a main part and a footer", async () => {
  await renderSite("/contact");
  expect(await screen.findByRole("link", { name: "Skip to content" })).toHaveAttribute(
    "href",
    "#content",
  );
  expect(screen.getByRole("main")).toHaveAttribute("id", "content");
  expect(screen.getByRole("navigation", { name: "Main" })).toBeVisible();
  expect(screen.getByRole("contentinfo")).toBeVisible();
  expect(screen.queryByRole("link", { name: "Open my main site" })).not.toBeInTheDocument();
});

test("the language button translates the page the visitor is on", async () => {
  await renderSite("/experience");
  await userEvent.click(await screen.findByRole("button", { name: /Switch to Nepali/ }));
  expect(await screen.findByRole("heading", { level: 1, name: "अनुभव" })).toBeVisible();
  expect(screen.getByRole("navigation", { name: "मुख्य मेनु" })).toBeVisible();
  expect(document.title).toBe("अनुभव, काठमाडौँका React डेभलपर | Ganesh Bhatt");
});
