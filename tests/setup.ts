import "@testing-library/jest-dom/vitest";

import { cleanup } from "@testing-library/react";
import { afterEach, beforeEach, vi } from "vitest";

import { resetBrowser } from "./support/browser";
import { goTo } from "./support/navigation";

vi.mock("next/navigation", async () => (await import("./support/navigation")).navigationModule);
vi.mock("next/link", async () => ({ default: (await import("./support/navigation")).FakeLink }));

beforeEach(() => {
  resetBrowser();
  goTo("/");
});

afterEach(() => {
  cleanup();
});
