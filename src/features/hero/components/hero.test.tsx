import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test } from "vitest";

import { renderOnSite } from "@tests/support/render-on-site";

import { Hero } from "./hero";

const hero = (
  <Hero
    id="top"
    content={{
      headline: "I build screens.",
      role: "Ganesh Bhatt, Frontend Developer",
      profile: "About 4 years.",
      cv: "/cv.pdf",
    }}
  />
);

test("leads to the work, the contact page and the CV", () => {
  renderOnSite(hero);
  expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("I build screens.");
  expect(screen.getByRole("link", { name: "See my work" })).toHaveAttribute("href", "/work");
  expect(screen.getByRole("link", { name: "Contact me" })).toHaveAttribute("href", "/contact");
  expect(screen.getByRole("link", { name: "Download CV" })).toHaveAttribute("download");
});

test("keeps the reader in Nepali", () => {
  renderOnSite(hero, "/ne");
  expect(screen.getByRole("link", { name: "मेरो काम हेर्नुहोस्" })).toHaveAttribute("href", "/ne/work");
});

test("the application moves through its steps", async () => {
  renderOnSite(hero);
  for (const action of ["Submit application", "Start video call", "Finish call", "Approve"]) {
    await userEvent.click(screen.getByRole("button", { name: action }));
  }
  expect(screen.getByText("Approved")).toBeVisible();
  await userEvent.click(screen.getByRole("button", { name: "Start again" }));
  expect(screen.getByText("Draft")).toBeVisible();
});
