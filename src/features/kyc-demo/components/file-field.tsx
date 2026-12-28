import { cn } from "cn";
import { FileCheck, Upload, X } from "lucide-react";
import { type ReactElement, useRef } from "react";
import { flushSync } from "react-dom";
import { useTranslation } from "react-i18next";

import type { FieldProps } from "@/core/kyc/field-props";
import { Button, buttonVariants } from "@/shared/ui/button";

import { FieldFrame } from "./field-frame";

export const FileField = (props: FieldProps<"file">): ReactElement => {
  const { t } = useTranslation("lab");
  const { value, onChange } = props;
  const removeButton = useRef<HTMLButtonElement>(null);
  const input = useRef<HTMLInputElement>(null);

  return (
    <FieldFrame {...props} hint={t("kyc.form.localFile")}>
      {(control) =>
        value === "" ? (
          <div>
            <input
              {...control}
              ref={input}
              type="file"
              accept="image/*,.pdf"
              className="peer sr-only"
              onChange={(event) => {
                const name = event.target.files?.[0]?.name;
                if (name === undefined) return;
                flushSync(() => {
                  onChange(name);
                });
                removeButton.current?.focus();
              }}
            />
            <label
              htmlFor={control.id}
              className={cn(
                buttonVariants({ variant: "outline" }),
                "cursor-pointer peer-focus-visible:outline-3 peer-focus-visible:outline-offset-3 peer-focus-visible:outline-engrave",
                control["aria-invalid"] && "border-stamp",
              )}
            >
              <Upload aria-hidden="true" />
              {t("kyc.form.chooseFile")}
            </label>
          </div>
        ) : (
          <div className="flex items-center gap-3 rounded-md border border-input pl-3">
            <FileCheck aria-hidden="true" className="size-5 shrink-0 text-engrave" />
            <span className="min-w-0 flex-1 truncate">{value}</span>
            <Button
              ref={removeButton}
              id={control.id}
              aria-describedby={control["aria-describedby"]}
              variant="ghost"
              size="icon"
              aria-label={t("kyc.form.removeFile", { name: value })}
              onClick={() => {
                flushSync(() => {
                  onChange("");
                });
                input.current?.focus();
              }}
            >
              <X aria-hidden="true" />
            </Button>
          </div>
        )
      }
    </FieldFrame>
  );
};
