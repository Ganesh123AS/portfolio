import { act, fireEvent, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";

import { renderOnSite } from "@tests/support/render-on-site";

import { stepLengths, tickLength } from "../use-transaction-feed";
import { TransactionsDemo } from "./transactions-demo";

const wait = (length: number): void => {
  act(() => {
    vi.advanceTimersByTime(length);
  });
};
const press = (name: string): void => {
  fireEvent.click(screen.getByRole("button", { name }));
};
const readRows = (): (string | null)[] => screen.getAllByRole("row").map((row) => row.textContent);

beforeEach(() => {
  vi.useFakeTimers();
  let seed = 7;
  vi.spyOn(Math, "random").mockImplementation(() => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  });
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

test("loads, then follows the bank", () => {
  renderOnSite(<TransactionsDemo />);
  expect(screen.getByText("Loading transfers")).toBeVisible();
  wait(stepLengths.connecting);
  const before = readRows();
  wait(tickLength * 2);
  expect(readRows()).not.toEqual(before);
});

test("keeps the table while offline and catches up afterwards", () => {
  renderOnSite(<TransactionsDemo />);
  wait(stepLengths.connecting);
  press("Drop the connection");
  const before = readRows();
  wait(stepLengths.offline - 100);
  expect(readRows()).toEqual(before);
  wait(100);
  expect(screen.getByRole("status")).toHaveTextContent("Reconnecting");
  wait(stepLengths.reconnecting);
  expect(screen.getByRole("status")).toHaveTextContent(/Loading what was missed/);
  wait(stepLengths["catching-up"]);
  expect(screen.getByRole("status")).toHaveTextContent(/Live again\. \d changes/);
  expect(readRows()).not.toEqual(before);
});

test("stops changing when it is paused", () => {
  renderOnSite(<TransactionsDemo />);
  wait(stepLengths.connecting);
  press("Pause updates");
  const before = readRows();
  wait(tickLength * 5);
  expect(readRows()).toEqual(before);
});

test("offers a way out when nothing matches", () => {
  renderOnSite(<TransactionsDemo />);
  wait(stepLengths.connecting);
  fireEvent.change(screen.getByRole("searchbox"), { target: { value: "nothing like this" } });
  expect(screen.queryByRole("table")).not.toBeInTheDocument();
  press("Clear the filters");
  expect(screen.getByRole("table", { name: "Transfers" })).toBeVisible();
  expect(screen.getByRole("searchbox")).toHaveValue("");
});

test("downloads exactly the rows and columns on the screen", async () => {
  const files: Blob[] = [];
  vi.stubGlobal(
    "URL",
    Object.assign(class extends URL {}, {
      createObjectURL: (file: Blob) => `blob:${files.push(file)}`,
      revokeObjectURL: () => undefined,
    }),
  );
  vi.spyOn(HTMLAnchorElement.prototype, "click").mockReturnValue();
  renderOnSite(<TransactionsDemo />);
  wait(stepLengths.connecting);
  fireEvent.click(screen.getByRole("checkbox", { name: "Rate" }));
  press("Download as CSV");
  const lines = (await files[0]?.text())?.split("\r\n") ?? [];
  expect(lines[0]).toContain("Reference,Status,Receiver,Sent,Received (NPR),Currency");
  expect(lines).toHaveLength(readRows().length);
});
