import { screen } from "@testing-library/react";
import { expect, test } from "vitest";

import { renderOnSite } from "@tests/support/render-on-site";

import { SiteFooter } from "./site-footer";

test("credits the authors of the 3D models and their licence", () => {
  renderOnSite(<SiteFooter />);
  expect(screen.getByRole("link", { name: /Gaming Desktop PC.*Yolala1232/ })).toBeVisible();
  expect(screen.getByRole("link", { name: /Stylized planet.*cmzw/ })).toBeVisible();
  expect(screen.getByRole("link", { name: "CC BY 4.0" })).toHaveAttribute(
    "href",
    "https://creativecommons.org/licenses/by/4.0/",
  );
});
