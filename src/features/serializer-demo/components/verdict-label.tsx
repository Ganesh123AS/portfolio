import { cn } from "cn";
import { Check, CircleOff, CircleX, type LucideIcon, TriangleAlert } from "lucide-react";
import type { ReactElement } from "react";
import { useTranslation } from "react-i18next";

import type { Verdict } from "@/core/serializer/round-trip";

interface Look {
  readonly icon: LucideIcon;
  readonly tone: string;
}

const looks: Readonly<Record<Verdict, Look>> = {
  same: { icon: Check, tone: "text-engrave" },
  changed: { icon: TriangleAlert, tone: "text-hold" },
  lost: { icon: CircleOff, tone: "text-stamp" },
  failed: { icon: CircleX, tone: "text-stamp" },
};

export interface VerdictLabelProps {
  readonly verdict: Verdict;
}

export const VerdictLabel = ({ verdict }: VerdictLabelProps): ReactElement => {
  const { t } = useTranslation("lab");
  const { icon: Icon, tone } = looks[verdict];
  return (
    <span className={cn("flex items-center gap-1.5 font-semibold", tone)}>
      <Icon aria-hidden="true" className="size-4 shrink-0" />
      {t(`serializer.verdicts.${verdict}`)}
    </span>
  );
};
