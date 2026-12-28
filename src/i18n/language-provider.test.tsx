import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ReactElement } from "react";
import { beforeEach, expect, test } from "vitest";

import { useLanguage } from "./language-context";
import { LanguageProvider } from "./language-provider";
import { languageStorageKey } from "./language-store";

const Reader = (): ReactElement => {
  const { locale, setLocale } = useLanguage();
  return (
    <button
      type="button"
      onClick={() => {
        setLocale("ne");
      }}
    >
      {locale}
    </button>
  );
};

beforeEach(() => {
  localStorage.clear();
  document.documentElement.lang = "en";
});

test("starts in English, changes for every reader and remembers the choice", async () => {
  render(
    <LanguageProvider>
      <Reader />
    </LanguageProvider>,
  );
  await userEvent.click(screen.getByRole("button", { name: "en" }));
  expect(await screen.findByRole("button", { name: "ne" })).toBeVisible();
  expect(document.documentElement).toHaveAttribute("lang", "ne");
  expect(localStorage.getItem(languageStorageKey)).toBe("ne");
});

test("a remembered language is used and the page is shown once it is translated", () => {
  document.documentElement.lang = "ne";
  document.documentElement.dataset["translating"] = "";
  render(
    <LanguageProvider>
      <Reader />
    </LanguageProvider>,
  );
  expect(screen.getByRole("button", { name: "ne" })).toBeInTheDocument();
  expect(document.documentElement).not.toHaveAttribute("data-translating");
});

test("reading the language outside the provider is a clear mistake", () => {
  expect(() => render(<Reader />)).toThrow("useLanguage must be used inside <LanguageProvider>");
});
