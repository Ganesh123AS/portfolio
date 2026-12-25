import { describe, expect, test } from "vitest";

import {
  type ApprovalAction,
  type ApprovalState,
  decide,
  startApproval,
} from "@/core/approval/approval";

const start = startApproval({ rate: "8.5", limit: "50000" });
const proposal: ApprovalAction = {
  kind: "propose",
  by: "asha",
  values: { rate: "9", limit: "50000" },
};

function follow(state: ApprovalState, ...actions: readonly ApprovalAction[]): ApprovalState {
  return actions.reduce((current, action) => {
    const result = decide(current, action);
    if (!result.ok) throw new Error(result.problem);
    return result.state;
  }, state);
}

const waiting = follow(start, proposal);

describe("maker and checker", () => {
  test("a proposal changes nothing until it is approved", () => {
    expect(waiting.current["rate"]).toBe("8.5");
    expect(waiting.proposal?.changes).toEqual([{ field: "rate", from: "8.5", to: "9" }]);
  });

  test("another person can approve it", () => {
    const approved = follow(waiting, { kind: "approve", by: "bikash" });
    expect(approved.current).toEqual({ rate: "9", limit: "50000" });
    expect(approved.proposal).toBeUndefined();
    expect(approved.audit.map((entry) => entry.event)).toEqual(["approved", "proposed"]);
  });

  test("a rejection keeps the current values and the reason", () => {
    const rejected = follow(waiting, { kind: "reject", by: "bikash", reason: " Too high " });
    expect(rejected.current["rate"]).toBe("8.5");
    expect(rejected.audit[0]).toMatchObject({
      event: "rejected",
      by: "bikash",
      reason: "Too high",
    });
  });

  test.each<[string, ApprovalState, ApprovalAction, string]>([
    ["approving your own change", waiting, { kind: "approve", by: "asha" }, "own-change"],
    [
      "rejecting your own change",
      waiting,
      { kind: "reject", by: "asha", reason: "x" },
      "own-change",
    ],
    [
      "rejecting without a reason",
      waiting,
      { kind: "reject", by: "bikash", reason: " " },
      "reason-missing",
    ],
    ["withdrawing someone else's change", waiting, { kind: "withdraw", by: "bikash" }, "not-yours"],
    ["a second proposal", waiting, { ...proposal, by: "bikash" }, "already-waiting"],
    ["approving nothing", start, { kind: "approve", by: "bikash" }, "nothing-waiting"],
    [
      "proposing no change",
      start,
      { kind: "propose", by: "asha", values: start.current },
      "nothing-changed",
    ],
  ])("refuses %s", (_name, state, action, problem) => {
    expect(decide(state, action)).toEqual({ ok: false, problem });
  });
});
