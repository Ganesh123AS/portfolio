export const applicationSteps = [
  "draft",
  "submitted",
  "video-kyc",
  "review",
  "approved",
  "rejected",
] as const;
export type ApplicationStep = (typeof applicationSteps)[number];

export const applicationActions = [
  "submit",
  "start-call",
  "finish-call",
  "approve",
  "reject",
  "restart",
] as const;
export type ApplicationAction = (typeof applicationActions)[number];

type Transitions = Readonly<
  Record<ApplicationStep, Readonly<Partial<Record<ApplicationAction, ApplicationStep>>>>
>;

const transitions: Transitions = {
  draft: { submit: "submitted" },
  submitted: { "start-call": "video-kyc" },
  "video-kyc": { "finish-call": "review" },
  review: { approve: "approved", reject: "rejected" },
  approved: { restart: "draft" },
  rejected: { restart: "draft" },
};

export const firstStep: ApplicationStep = "draft";

export function actionsFor(step: ApplicationStep): readonly ApplicationAction[] {
  return applicationActions.filter((action) => transitions[step][action] !== undefined);
}

export function nextStep(step: ApplicationStep, action: ApplicationAction): ApplicationStep {
  return transitions[step][action] ?? step;
}

export function isDecided(step: ApplicationStep): boolean {
  return step === "approved" || step === "rejected";
}

export function positionOf(step: ApplicationStep): number {
  return Math.min(applicationSteps.indexOf(step), 4);
}
