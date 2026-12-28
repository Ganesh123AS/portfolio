import type { ReactElement } from "react";
import { useTranslation } from "react-i18next";

import { Kbd } from "@/shared/ui/kbd";
import { Label } from "@/shared/ui/label";
import { Switch } from "@/shared/ui/switch";

import { shortcuts } from "../shortcuts";

export interface ShortcutListProps {
  readonly isOn: boolean;
  readonly onToggle: (isOn: boolean) => void;
}

export const ShortcutList = ({ isOn, onToggle }: ShortcutListProps): ReactElement => {
  const { t } = useTranslation("lab");
  return (
    <section aria-labelledby="shortcuts-title">
      <h2 id="shortcuts-title" className="text-2xl font-bold">
        {t("approval.shortcuts.title")}
      </h2>
      <Label className="min-h-11 cursor-pointer">
        <Switch checked={isOn} onCheckedChange={onToggle} />
        {t("approval.shortcuts.toggle")}
      </Label>
      <dl className="grid grid-cols-[auto_1fr] items-center gap-x-4 gap-y-2">
        {shortcuts.map(({ key, name }) => (
          <div key={key} className="contents">
            <dt>
              <Kbd>{key.toUpperCase()}</Kbd>
            </dt>
            <dd className={isOn ? undefined : "text-ink-soft line-through"}>
              {t(`approval.shortcuts.${name}`)}
            </dd>
          </div>
        ))}
      </dl>
      <p className="mt-3 text-ink-soft">{t("approval.shortcuts.note")}</p>
    </section>
  );
};
