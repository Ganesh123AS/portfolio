import { render, screen } from "@testing-library/react";
import type { ReactElement } from "react";
import { createRoutesStub, data } from "react-router";
import { beforeEach, expect, test, vi } from "vitest";

import { I18nProvider } from "@/i18n/i18n-provider";
import { loadMessages } from "@/i18n/load-messages";

import { RouteError } from "./route-error";

const messages = loadMessages("en", ["common"]);

function TranslatedError(): ReactElement {
  return (
    <I18nProvider locale="en" messages={messages}>
      <RouteError />
    </I18nProvider>
  );
}

function renderFailure(fail: () => never): void {
  const Site = createRoutesStub([
    { path: "/", loader: fail, Component: () => null, ErrorBoundary: TranslatedError },
  ]);
  render(<Site />);
}

beforeEach(() => {
  vi.spyOn(console, "error").mockReturnValue();
});

test("a missing page is explained as missing", async () => {
  renderFailure(() => {
    throw data(null, { status: 404 });
  });
  expect(await screen.findByText("This page does not exist")).toBeVisible();
});

test("any other failure offers to reload the page", async () => {
  renderFailure(() => {
    throw new Error("Broken");
  });
  expect(await screen.findByRole("alert")).toHaveTextContent("This page stopped working");
  expect(screen.getByRole("button", { name: "Reload the page" })).toBeEnabled();
});
