import { cn } from "cn";
import {
  BadgeCheck,
  CircleX,
  ClipboardCheck,
  FilePenLine,
  type LucideIcon,
  Send,
  Video,
} from "lucide-react";
import { type ReactElement, useRef } from "react";
import { useTranslation } from "react-i18next";

import {
  actionsFor,
  type ApplicationAction,
  type ApplicationStep,
  positionOf,
} from "@/core/workflow/application-workflow";
import { localizeDigits } from "@/i18n/dates";
import { useLocale } from "@/i18n/use-locale";
import { Button } from "@/shared/ui/button";
import { Card, CardContent, CardFooter, CardHeader } from "@/shared/ui/card";

const icons: Readonly<Record<ApplicationStep, LucideIcon>> = {
  draft: FilePenLine,
  submitted: Send,
  "video-kyc": Video,
  review: ClipboardCheck,
  approved: BadgeCheck,
  rejected: CircleX,
};

const tones: Readonly<Record<ApplicationStep, string>> = {
  draft: "text-ink",
  submitted: "text-hold",
  "video-kyc": "text-hold",
  review: "text-hold",
  approved: "text-engrave",
  rejected: "text-stamp",
};

const places = [0, 1, 2, 3, 4] as const;

export interface WorkflowCardProps {
  readonly step: ApplicationStep;
  readonly onAction: (action: ApplicationAction) => void;
  readonly className?: string;
}

export function WorkflowCard({ step, onAction, className }: WorkflowCardProps): ReactElement {
  const { t } = useTranslation("home");
  const locale = useLocale();
  const firstButton = useRef<HTMLButtonElement>(null);
  const position = positionOf(step);
  const Icon = icons[step];

  function act(action: ApplicationAction): void {
    onAction(action);
    firstButton.current?.focus({ preventScroll: true });
  }

  return (
    <Card className={cn("gap-3 py-5", className)} data-step={step}>
      <CardHeader className="flex items-baseline justify-between gap-4 px-5">
        <div>
          <p className="font-semibold">{t("workflow.title")}</p>
          <p className="text-sm text-ink-soft">{t("workflow.bank")}</p>
        </div>
        <p className="font-mono text-sm whitespace-nowrap text-ink-soft">HDB-2083-0142</p>
      </CardHeader>
      <CardContent className="px-5">
        <div className="flex gap-1.5" aria-hidden="true">
          {places.map((place) => (
            <span
              key={place}
              className={cn(
                "h-1.5 flex-1 rounded-full",
                place > position && "bg-line",
                place <= position && (step === "rejected" ? "bg-stamp" : "bg-engrave"),
              )}
            />
          ))}
        </div>
        <div aria-live="polite" className="mt-3 min-h-26">
          <p className="text-sm text-ink-soft">
            {t("workflow.progress", { position: localizeDigits(position + 1, locale) })}
          </p>
          <p
            className={cn(
              "mt-1 flex items-center gap-2.5 font-display text-3xl font-bold",
              tones[step],
            )}
          >
            <Icon className="size-7 shrink-0" aria-hidden="true" />
            {t(`workflow.steps.${step}.name`)}
          </p>
          <p className="mt-1.5">{t(`workflow.steps.${step}.note`)}</p>
        </div>
      </CardContent>
      <CardFooter className="flex-wrap items-center gap-2.5 px-5">
        {actionsFor(step).map((action, index) => (
          <Button
            key={index}
            ref={index === 0 ? firstButton : undefined}
            variant={index === 0 ? "default" : "outline"}
            onClick={() => {
              act(action);
            }}
          >
            {t(`workflow.actions.${action}`)}
          </Button>
        ))}
        <p className="ml-auto text-sm text-ink-soft">{t("workflow.sample")}</p>
      </CardFooter>
    </Card>
  );
}
