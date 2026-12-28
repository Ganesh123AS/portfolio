import { screen } from "@testing-library/react";
import { expect, test } from "vitest";

import { renderOnSite } from "@tests/support/render-on-site";

import { MainSiteNotice } from "./main-site-notice";

test("names the main site and opens it with a button", () => {
  renderOnSite(<MainSiteNotice href="https://main.example.com" />);
  expect(screen.getByText("My main site is main.example.com")).toBeVisible();
  expect(screen.getByRole("link", { name: "Open my main site" })).toHaveAttribute(
    "href",
    "https://main.example.com",
  );
});

test("is translated", () => {
  renderOnSite(<MainSiteNotice href="https://main.example.com" />, { locale: "ne" });
  expect(screen.getByRole("link", { name: "मुख्य साइट खोल्नुहोस्" })).toBeVisible();
});
