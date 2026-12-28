import { Database, UserRoundCheck } from "lucide-react";
import type { ReactElement } from "react";
import { useTranslation } from "react-i18next";

import type { FieldMark } from "@/core/kyc/form-state";
import { FieldDescription, FieldError } from "@/shared/ui/field";

export interface FieldNotesProps {
  readonly id: string;
  readonly mark: FieldMark | undefined;
  readonly hint?: string | undefined;
  readonly problem: string | undefined;
}

const icons = { filled: Database, kept: UserRoundCheck } as const;

export const FieldNotes = ({ id, mark, hint, problem }: FieldNotesProps): ReactElement => {
  const { t } = useTranslation("lab");
  const Icon = mark === undefined ? undefined : icons[mark];

  return (
    <div id={id} className="space-y-1 empty:hidden">
      {mark !== undefined && Icon !== undefined && (
        <p className="flex items-center gap-2 text-engrave">
          <Icon aria-hidden="true" className="size-4 shrink-0" />
          {t(`kyc.marks.${mark}`)}
        </p>
      )}
      {hint !== undefined && <FieldDescription className="text-base">{hint}</FieldDescription>}
      <FieldError>{problem}</FieldError>
    </div>
  );
};
