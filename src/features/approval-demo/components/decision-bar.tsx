import { Check, Clock, Send, TriangleAlert, Undo2, X } from "lucide-react";
import { type ReactElement, useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";

import { Button } from "@/shared/ui/button";

import type { ApprovalSession, SessionAction } from "../approval-session";
import { RejectionForm } from "./rejection-form";

export interface DecisionBarProps {
  readonly session: ApprovalSession;
  readonly onAction: (action: SessionAction) => void;
}

export const DecisionBar = ({ session, onAction }: DecisionBarProps): ReactElement => {
  const { t } = useTranslation("lab");
  const { approval, person, problem, outcome, isRejecting, reason } = session;
  const { proposal, audit } = approval;
  const news = useRef<HTMLDivElement>(null);
  const steps = audit.length;
  const seenSteps = useRef(steps);

  useEffect(() => {
    if (seenSteps.current === steps) return;
    seenSteps.current = steps;
    news.current?.focus();
  }, [steps]);

  return (
    <div className="mt-5 space-y-4">
      <div ref={news} tabIndex={-1} className="min-h-14 outline-none">
        <p role="status" className="font-semibold">
          {outcome !== undefined && t(`approval.outcomes.${outcome}`)}
        </p>
        {proposal !== undefined && (
          <p className="flex items-center gap-2 text-hold">
            <Clock aria-hidden="true" className="size-4 shrink-0" />
            {t("approval.waitingFor", { name: t(`approval.people.${proposal.by}`) })}
          </p>
        )}
        <div role="alert">
          {problem !== undefined && (
            <p className="flex gap-2 font-semibold text-stamp">
              <TriangleAlert aria-hidden="true" className="mt-1 size-4 shrink-0" />
              {t(`approval.problems.${problem}`)}
            </p>
          )}
        </div>
      </div>
      {isRejecting ? (
        <RejectionForm
          reason={reason}
          hasProblem={problem === "reason-missing"}
          onAction={onAction}
        />
      ) : (
        <div className="flex flex-wrap gap-3">
          {proposal === undefined ? (
            <Button
              onClick={() => {
                onAction({ kind: "propose" });
              }}
            >
              <Send aria-hidden="true" />
              {t("approval.actions.propose")}
            </Button>
          ) : (
            <>
              <Button
                onClick={() => {
                  onAction({ kind: "approve" });
                }}
              >
                <Check aria-hidden="true" />
                {t("approval.actions.approve")}
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  onAction({ kind: "ask-reason" });
                }}
              >
                <X aria-hidden="true" />
                {t("approval.actions.reject")}
              </Button>
              {proposal.by === person && (
                <Button
                  variant="ghost"
                  onClick={() => {
                    onAction({ kind: "withdraw" });
                  }}
                >
                  <Undo2 aria-hidden="true" />
                  {t("approval.actions.withdraw")}
                </Button>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
};
