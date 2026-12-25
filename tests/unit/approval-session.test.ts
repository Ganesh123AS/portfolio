import { describe, expect, test } from "vitest";

import {
  type ApprovalSession,
  firstSession,
  type SessionAction,
  updateSession,
} from "@/features/approval-demo/approval-session";

function run(...actions: readonly SessionAction[]): ApprovalSession {
  return actions.reduce(updateSession, firstSession);
}

const edit = (value: string): SessionAction => ({ kind: "edit", field: "interestRate", value });

describe("a session with a maker and a checker", () => {
  test.each(["", "nine", "9.", "-1", "9 5"])("%j is not accepted as a value", (value) => {
    const session = run(edit(value), { kind: "propose" });
    expect(session.problem).toBe("not-a-number");
    expect(session.approval.proposal).toBeUndefined();
  });

  test("a withdrawn change can be edited again, a rejected one starts over", () => {
    const withdrawn = run(edit("9"), { kind: "propose" }, { kind: "withdraw" });
    expect(withdrawn.draft["interestRate"]).toBe("9");
    const rejected = run(
      edit("9"),
      { kind: "propose" },
      { kind: "switch", person: "bikash" },
      { kind: "ask-reason" },
      { kind: "write-reason", reason: "Too high" },
      { kind: "reject" },
    );
    expect(rejected.outcome).toBe("rejected");
    expect(rejected.draft["interestRate"]).toBe("8.5");
  });

  test("a reason is not asked for when the person may not decide", () => {
    expect(run({ kind: "ask-reason" })).toMatchObject({
      problem: "nothing-waiting",
      isRejecting: false,
    });
    expect(run(edit("9"), { kind: "propose" }, { kind: "ask-reason" })).toMatchObject({
      problem: "own-change",
      isRejecting: false,
    });
  });
});
