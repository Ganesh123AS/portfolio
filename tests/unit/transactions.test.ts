import { describe, expect, test } from "vitest";

import { SimulatedBank } from "@/core/transactions/simulated-bank";
import {
  countByStatus,
  emptyFeed,
  type FeedState,
  toCsv,
  type Transaction,
  updateFeed,
  viewTransactions,
} from "@/core/transactions/transactions";

function createBank(): SimulatedBank {
  let step = 0;
  return new SimulatedBank(() => {
    step = (step * 16807 + 11) % 2147483647;
    return step / 2147483647;
  });
}

function connect(bank: SimulatedBank, state: FeedState = emptyFeed): FeedState {
  return updateFeed(state, { kind: "caught-up", events: bank.eventsAfter(state.lastSequence) });
}

describe("live transactions", () => {
  test("catching up after a break gives the same table as never leaving", () => {
    const bank = createBank();
    let steady = connect(bank);
    let broken = connect(bank);
    for (let minute = 0; minute < 60; minute += 1) {
      bank.tick();
      steady = updateFeed(steady, {
        kind: "events",
        events: bank.eventsAfter(steady.lastSequence),
      });
    }
    expect(broken.transactions).not.toEqual(steady.transactions);
    broken = connect(bank, broken);
    expect(broken.transactions).toEqual(steady.transactions);
    expect(broken.caughtUp).toBe(60);
    expect(broken.connection).toBe("live");
  });

  test("an old or repeated event changes nothing", () => {
    const bank = createBank();
    const state = connect(bank);
    expect(updateFeed(state, { kind: "events", events: bank.eventsAfter(0) })).toBe(state);
  });

  test("a finished payment never changes again", () => {
    const bank = createBank();
    for (let minute = 0; minute < 200; minute += 1) bank.tick();
    const finished = new Set<string>();
    for (const { transaction } of bank.eventsAfter(0)) {
      expect(finished.has(transaction.id)).toBe(false);
      if (transaction.status === "paid" || transaction.status === "failed")
        finished.add(transaction.id);
    }
  });
});

const transactions: readonly Transaction[] = [
  { id: "B", receiver: "Two", currency: "USD", sent: 10, rate: 100, status: "paid", minute: 0 },
  { id: "A", receiver: "One", currency: "JPY", sent: 500, rate: 0.9, status: "failed", minute: 0 },
  { id: "C", receiver: "Three", currency: "USD", sent: 5, rate: 100, status: "paid", minute: 0 },
];

describe("the table", () => {
  const view = { column: "id", direction: "ascending", status: "all", search: "" } as const;
  const ids = (rows: readonly Transaction[]): string => rows.map((row) => row.id).join("");

  test("sorts by the amount received, in both directions", () => {
    expect(ids(viewTransactions(transactions, { ...view, column: "received" }))).toBe("ACB");
    expect(
      ids(viewTransactions(transactions, { ...view, column: "received", direction: "descending" })),
    ).toBe("BCA");
  });

  test("filters by status and text", () => {
    expect(ids(viewTransactions(transactions, { ...view, status: "paid" }))).toBe("BC");
    expect(ids(viewTransactions(transactions, { ...view, search: "thr" }))).toBe("C");
  });

  test("counts every status", () => {
    expect(countByStatus(transactions)).toEqual({ created: 0, processing: 0, paid: 2, failed: 1 });
  });

  test("CSV quotes special characters and blocks formulas", () => {
    expect(
      toCsv([
        ["a,b", 'say "hi"', 5],
        ["=SUM(A1)", "-x", -2],
      ]),
    ).toBe('"a,b","say ""hi""",5\r\n\'=SUM(A1),\'-x,-2');
  });
});
