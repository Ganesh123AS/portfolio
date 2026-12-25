import { cn } from "cn";
import { UserRound } from "lucide-react";
import type { ReactElement } from "react";
import { useTranslation } from "react-i18next";

import { people, type Person } from "@/core/approval/approval";

export interface PersonSwitchProps {
  readonly person: Person;
  readonly onSwitch: (person: Person) => void;
}

export function PersonSwitch({ person, onSwitch }: PersonSwitchProps): ReactElement {
  const { t } = useTranslation("lab");
  return (
    <fieldset>
      <legend className="mb-2 font-semibold">{t("approval.workingAs")}</legend>
      <div className="flex w-fit flex-wrap gap-1 rounded-md border border-input p-1">
        {people.map((name) => (
          <label
            key={name}
            className={cn(
              "flex min-h-11 cursor-pointer items-center gap-2 rounded-sm px-4 font-semibold has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-engrave",
              name === person ? "bg-engrave text-on-engrave" : "hover:text-engrave",
            )}
          >
            <input
              type="radio"
              name="person"
              value={name}
              checked={name === person}
              className="sr-only"
              onChange={() => {
                onSwitch(name);
              }}
            />
            <UserRound aria-hidden="true" className="size-4" />
            {t(`approval.people.${name}`)}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
