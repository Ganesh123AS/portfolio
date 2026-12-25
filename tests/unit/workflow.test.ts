import { describe, expect, test } from "vitest";

import {
  actionsFor,
  type ApplicationAction,
  applicationActions,
  type ApplicationStep,
  applicationSteps,
  firstStep,
  isDecided,
  nextStep,
  positionOf,
} from "@/core/workflow/application-workflow";

function follow(...actions: readonly ApplicationAction[]): ApplicationStep {
  return actions.reduce<ApplicationStep>(nextStep, firstStep);
}

describe("application workflow", () => {
  test("goes from draft to approved", () => {
    expect(follow("submit", "start-call", "finish-call", "approve")).toBe("approved");
  });

  test("goes from draft to rejected, then can start again", () => {
    expect(follow("submit", "start-call", "finish-call", "reject")).toBe("rejected");
    expect(follow("submit", "start-call", "finish-call", "reject", "restart")).toBe("draft");
  });

  test("cannot be approved before the review", () => {
    expect(follow("approve")).toBe("draft");
    expect(follow("submit", "approve")).toBe("submitted");
    expect(follow("submit", "start-call", "approve")).toBe("video-kyc");
  });

  test("ignores every action a step does not offer", () => {
    for (const step of applicationSteps) {
      const offered = actionsFor(step);
      for (const action of applicationActions) {
        if (!offered.includes(action)) expect(nextStep(step, action)).toBe(step);
      }
    }
  });

  test("never leaves the visitor without a next action", () => {
    for (const step of applicationSteps) expect(actionsFor(step).length).toBeGreaterThan(0);
  });

  test("both decisions share the last place", () => {
    expect(positionOf("approved")).toBe(4);
    expect(positionOf("rejected")).toBe(4);
    expect(applicationSteps.filter(isDecided)).toEqual(["approved", "rejected"]);
  });
});
