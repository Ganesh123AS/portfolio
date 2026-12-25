import { useTranslation } from "react-i18next";

import type { FieldKind } from "@/core/kyc/form-definition";
import type { FieldProblem } from "@/core/kyc/form-values";

type ProblemMessage = FieldProblem | "file";

const messagesForEmpty: Readonly<Partial<Record<FieldKind, ProblemMessage>>> = {
  "nepali-date": "date",
  select: "option",
  file: "file",
};

export function useProblemText(
  kind: FieldKind,
  problem: FieldProblem | undefined,
): string | undefined {
  const { t } = useTranslation("lab");
  if (problem === undefined) return undefined;
  const message = problem === "required" ? (messagesForEmpty[kind] ?? problem) : problem;
  return t(`kyc.problems.${message}`);
}
