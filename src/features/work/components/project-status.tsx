import { CodeXml, Globe, Hammer, Lock, type LucideIcon } from "lucide-react";
import type { ReactElement } from "react";
import { useTranslation } from "react-i18next";

import type { ProjectStatus as Status } from "@/core/content/types";
import { Badge } from "@/shared/ui/badge";

const icons: Readonly<Record<Status, LucideIcon>> = {
  "public-code": CodeXml,
  "in-development": Hammer,
  "private-work": Lock,
  "live-site": Globe,
};

export interface ProjectStatusProps {
  readonly status: Status;
}

export const ProjectStatus = ({ status }: ProjectStatusProps): ReactElement => {
  const { t } = useTranslation();
  const Icon = icons[status];
  return (
    <Badge variant="outline">
      <Icon aria-hidden="true" />
      {t(`project.status.${status}`)}
    </Badge>
  );
};
