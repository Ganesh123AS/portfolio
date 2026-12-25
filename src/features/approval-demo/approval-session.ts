import {
  type ApprovalAction,
  type ApprovalProblem,
  type ApprovalState,
  type AuditEntry,
  decide,
  type Person,
  type RecordValues,
  startApproval,
  whyNotDecide,
} from "@/core/approval/approval";

export const settingNames = ["interestRate", "minimumDeposit", "term", "withdrawalFee"] as const;
export type SettingName = (typeof settingNames)[number];

export type SessionProblem = ApprovalProblem | "not-a-number";

export interface ApprovalSession {
  readonly approval: ApprovalState;
  readonly person: Person;
  readonly draft: RecordValues;
  readonly isRejecting: boolean;
  readonly reason: string;
  readonly problem: SessionProblem | undefined;
  readonly outcome: AuditEntry["event"] | undefined;
}

export type SessionAction =
  | { readonly kind: "switch"; readonly person: Person }
  | { readonly kind: "edit"; readonly field: SettingName; readonly value: string }
  | { readonly kind: "write-reason"; readonly reason: string }
  | {
      readonly kind: "propose" | "approve" | "ask-reason" | "keep-waiting" | "reject" | "withdraw";
    };

const firstValues: Readonly<Record<SettingName, string>> = {
  interestRate: "8.5",
  minimumDeposit: "10000",
  term: "12",
  withdrawalFee: "1.5",
};

export const firstSession: ApprovalSession = {
  approval: startApproval(firstValues),
  person: "asha",
  draft: firstValues,
  isRejecting: false,
  reason: "",
  problem: undefined,
  outcome: undefined,
};

function hasOnlyNumbers(values: RecordValues): boolean {
  return Object.values(values).every((value) => /^\d+(\.\d+)?$/.test(value.trim()));
}

function draftAfter(session: ApprovalSession, approval: ApprovalState): RecordValues {
  return approval.audit[0]?.event === "withdrawn" ? session.draft : approval.current;
}

function attempt(session: ApprovalSession, action: ApprovalAction): ApprovalSession {
  const result = decide(session.approval, action);
  if (!result.ok) return { ...session, problem: result.problem, outcome: undefined };
  const approval = result.state;
  return {
    ...session,
    approval,
    draft: action.kind === "propose" ? session.draft : draftAfter(session, approval),
    isRejecting: false,
    reason: "",
    problem: undefined,
    outcome: approval.audit[0]?.event,
  };
}

export function updateSession(session: ApprovalSession, action: SessionAction): ApprovalSession {
  const { person: by, draft, reason, approval } = session;
  switch (action.kind) {
    case "switch":
      return { ...session, person: action.person, isRejecting: false, problem: undefined };
    case "edit":
      return {
        ...session,
        draft: { ...draft, [action.field]: action.value },
        problem: undefined,
        outcome: undefined,
      };
    case "write-reason":
      return { ...session, reason: action.reason, problem: undefined };
    case "ask-reason": {
      const problem = whyNotDecide(approval, by);
      return { ...session, problem, isRejecting: problem === undefined, outcome: undefined };
    }
    case "keep-waiting":
      return { ...session, isRejecting: false, reason: "", problem: undefined };
    case "propose":
      if (approval.proposal === undefined && !hasOnlyNumbers(draft)) {
        return { ...session, problem: "not-a-number", outcome: undefined };
      }
      return attempt(session, { kind: "propose", by, values: draft });
    case "approve":
      return attempt(session, { kind: "approve", by });
    case "reject":
      return attempt(session, { kind: "reject", by, reason });
    case "withdraw":
      return attempt(session, { kind: "withdraw", by });
  }
}
