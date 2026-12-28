import type { ReactElement } from "react";

import { Checkbox } from "@/shared/ui/checkbox";
import { Label } from "@/shared/ui/label";

import { type SampleName, samples } from "../samples";

export interface SamplePickerProps {
  readonly title: string;
  readonly names: readonly SampleName[];
  readonly chosen: readonly SampleName[];
  readonly onToggle: (name: SampleName, isChosen: boolean) => void;
}

export const SamplePicker = ({
  title,
  names,
  chosen,
  onToggle,
}: SamplePickerProps): ReactElement => {
  return (
    <fieldset className="min-w-0">
      <legend className="mb-2 text-lg font-semibold">{title}</legend>
      {names.map((name) => (
        <Label key={name} className="min-h-11 cursor-pointer gap-3 border-t py-2 font-normal">
          <Checkbox
            checked={chosen.includes(name)}
            onCheckedChange={(isChecked) => {
              onToggle(name, isChecked === true);
            }}
          />
          <code className="min-w-0 font-mono text-sm break-words">
            <span className="text-ink-soft">{name}:</span> {samples[name].code}
          </code>
        </Label>
      ))}
    </fieldset>
  );
};
