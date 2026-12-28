import type { ReactElement } from "react";
import { useTranslation } from "react-i18next";

import type { FieldProps } from "@/core/kyc/field-props";
import { NativeSelect, NativeSelectOption } from "@/shared/ui/native-select";

import { FieldFrame } from "./field-frame";

export const SelectField = (props: FieldProps<"select">): ReactElement => {
  const { t } = useTranslation("lab");
  const { field, value, onChange } = props;
  return (
    <FieldFrame {...props}>
      {(control) => (
        <NativeSelect
          {...control}
          value={field.options.includes(value) ? value : ""}
          onChange={(event) => {
            onChange(event.target.value);
          }}
        >
          <NativeSelectOption value="">{t("kyc.form.choose")}</NativeSelectOption>
          {field.options.map((option) => (
            <NativeSelectOption key={option} value={option}>
              {option}
            </NativeSelectOption>
          ))}
        </NativeSelect>
      )}
    </FieldFrame>
  );
};
