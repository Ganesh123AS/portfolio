import { cn } from "cn";
import { BadgeCheck, CircleX, FilePlus, LoaderCircle, type LucideIcon } from "lucide-react";
import type { ReactElement } from "react";
import { useTranslation } from "react-i18next";

import type { TransactionStatus } from "@/core/transactions/transactions";

const icons: Readonly<Record<TransactionStatus, LucideIcon>> = {
  created: FilePlus,
  processing: LoaderCircle,
  paid: BadgeCheck,
  failed: CircleX,
};

const tones: Readonly<Record<TransactionStatus, string>> = {
  created: "text-ink-soft",
  processing: "text-hold",
  paid: "text-engrave",
  failed: "text-stamp",
};

export interface StatusLabelProps {
  readonly status: TransactionStatus;
}

export const StatusLabel = ({ status }: StatusLabelProps): ReactElement => {
  const { t } = useTranslation("lab");
  const Icon = icons[status];
  return (
    <span className={cn("inline-flex items-center gap-2 font-semibold", tones[status])}>
      <Icon aria-hidden="true" className="size-4 shrink-0" />
      {t(`transactions.statuses.${status}`)}
    </span>
  );
};
