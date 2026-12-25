export const people = ["asha", "bikash"] as const;
export type Person = (typeof people)[number];

export type RecordValues = Readonly<Record<string, string>>;

export interface Change {
  readonly field: string;
  readonly from: string;
  readonly to: string;
}

export interface Proposal {
  readonly by: Person;
  readonly changes: readonly Change[];
}

export interface AuditEntry {
  readonly id: number;
  readonly by: Person;
  readonly event: "proposed" | "approved" | "rejected" | "withdrawn";
  readonly changes: readonly Change[];
  readonly reason?: string;
}

export interface ApprovalState {
  readonly current: RecordValues;
  readonly proposal: Proposal | undefined;
  readonly audit: readonly AuditEntry[];
}

export type ApprovalAction =
  | { readonly kind: "propose"; readonly by: Person; readonly values: RecordValues }
  | { readonly kind: "approve"; readonly by: Person }
  | { readonly kind: "reject"; readonly by: Person; readonly reason: string }
  | { readonly kind: "withdraw"; readonly by: Person };

export type ApprovalProblem =
  | "nothing-changed"
  | "already-waiting"
  | "nothing-waiting"
  | "own-change"
  | "not-yours"
  | "reason-missing";

export type ApprovalResult =
  | { readonly ok: true; readonly state: ApprovalState }
  | { readonly ok: false; readonly problem: ApprovalProblem };

export function startApproval(current: RecordValues): ApprovalState {
  return { current, proposal: undefined, audit: [] };
}

export function compareValues(current: RecordValues, proposed: RecordValues): readonly Change[] {
  return Object.keys(current).flatMap((field): Change[] => {
    const from = current[field] ?? "";
    const to = (proposed[field] ?? from).trim();
    return from === to ? [] : [{ field, from, to }];
  });
}

function record(
  state: ApprovalState,
  entry: Omit<AuditEntry, "id">,
  next: Partial<ApprovalState>,
): ApprovalResult {
  const audit = [{ ...entry, id: state.audit.length + 1 }, ...state.audit];
  return { ok: true, state: { ...state, ...next, audit } };
}

function refuse(problem: ApprovalProblem): ApprovalResult {
  return { ok: false, problem };
}

export function decide(state: ApprovalState, action: ApprovalAction): ApprovalResult {
  const { proposal, current } = state;

  if (action.kind === "propose") {
    if (proposal !== undefined) return refuse("already-waiting");
    const changes = compareValues(current, action.values);
    if (changes.length === 0) return refuse("nothing-changed");
    const { by } = action;
    return record(state, { by, event: "proposed", changes }, { proposal: { by, changes } });
  }

  if (proposal === undefined) return refuse("nothing-waiting");
  const { changes } = proposal;
  const { by } = action;

  if (action.kind === "withdraw") {
    if (proposal.by !== by) return refuse("not-yours");
    return record(state, { by, event: "withdrawn", changes }, { proposal: undefined });
  }
  if (proposal.by === by) return refuse("own-change");

  if (action.kind === "reject") {
    const reason = action.reason.trim();
    if (reason === "") return refuse("reason-missing");
    return record(state, { by, event: "rejected", changes, reason }, { proposal: undefined });
  }

  const approved = Object.fromEntries(changes.map((change) => [change.field, change.to]));
  return record(
    state,
    { by, event: "approved", changes },
    { proposal: undefined, current: { ...current, ...approved } },
  );
}

export function whyNotDecide(state: ApprovalState, by: Person): ApprovalProblem | undefined {
  if (state.proposal === undefined) return "nothing-waiting";
  return state.proposal.by === by ? "own-change" : undefined;
}
