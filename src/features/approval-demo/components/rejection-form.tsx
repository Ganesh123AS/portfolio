import { type ReactElement, useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";

import { Button } from "@/shared/ui/button";
import { Label } from "@/shared/ui/label";
import { Textarea } from "@/shared/ui/textarea";

import type { SessionAction } from "../approval-session";

export interface RejectionFormProps {
  readonly reason: string;
  readonly hasProblem: boolean;
  readonly onAction: (action: SessionAction) => void;
}

export const RejectionForm = ({
  reason,
  hasProblem,
  onAction,
}: RejectionFormProps): ReactElement => {
  const { t } = useTranslation("lab");
  const field = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    field.current?.focus();
  }, []);

  return (
    <form
      noValidate
      className="space-y-3"
      onSubmit={(event) => {
        event.preventDefault();
        onAction({ kind: "reject" });
        field.current?.focus();
      }}
    >
      <Label htmlFor="rejection-reason">{t("approval.reason")}</Label>
      <Textarea
        id="rejection-reason"
        ref={field}
        rows={3}
        required
        aria-invalid={hasProblem}
        value={reason}
        onChange={(event) => {
          onAction({ kind: "write-reason", reason: event.target.value });
        }}
      />
      <div className="flex flex-wrap gap-3">
        <Button type="submit" variant="main">
          {t("approval.actions.confirmReject")}
        </Button>
        <Button
          variant="ghost"
          type="button"
          onClick={() => {
            onAction({ kind: "keep-waiting" });
          }}
        >
          {t("approval.actions.cancel")}
        </Button>
      </div>
    </form>
  );
};
