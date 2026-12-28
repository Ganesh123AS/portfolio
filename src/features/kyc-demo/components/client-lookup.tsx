import { Database, LoaderCircle, UserRoundCheck, UserRoundX } from "lucide-react";
import { type ReactElement, useState } from "react";
import { useTranslation } from "react-i18next";

import type { FormDefinition } from "@/core/kyc/form-definition";
import type { LoadedFields } from "@/core/kyc/form-state";
import { Button } from "@/shared/ui/button";
import { Label } from "@/shared/ui/label";
import { NativeSelect, NativeSelectOption } from "@/shared/ui/native-select";

import { type ClientCode, clientCodes, findSampleClient } from "../sample";
import type { LookupStatus } from "../use-client-lookup";

export interface ClientLookupProps {
  readonly status: LookupStatus;
  readonly definition: FormDefinition;
  readonly loaded: LoadedFields | undefined;
  readonly onLoad: (code: ClientCode) => void;
}

export const ClientLookup = ({
  status,
  definition,
  loaded,
  onLoad,
}: ClientLookupProps): ReactElement => {
  const { t } = useTranslation("lab");
  const [code, setCode] = useState<ClientCode>(clientCodes[0]);
  const isLoading = status.kind === "loading";

  const listLabels = (names: readonly string[]): string => {
    return definition.fields
      .filter((field) => names.includes(field.name))
      .map((field) => field.label)
      .join(", ");
  };

  return (
    <section aria-labelledby="lookup-title" className="rounded-lg border bg-card p-5 md:p-6">
      <h2 id="lookup-title" className="text-2xl font-bold">
        {t("kyc.lookup.title")}
      </h2>
      <div className="mt-4 flex flex-wrap items-end gap-4">
        <div className="min-w-60 flex-1 space-y-2">
          <Label htmlFor="client-code">{t("kyc.lookup.code")}</Label>
          <NativeSelect
            id="client-code"
            value={code}
            onChange={(event) => {
              const chosen = clientCodes.find((item) => item === event.target.value);
              if (chosen !== undefined) setCode(chosen);
            }}
          >
            {clientCodes.map((item) => (
              <NativeSelectOption key={item} value={item}>
                {findSampleClient(item, t) === undefined
                  ? t("kyc.lookup.notClient", { code: item })
                  : item}
              </NativeSelectOption>
            ))}
          </NativeSelect>
        </div>
        <Button
          aria-disabled={isLoading}
          onClick={() => {
            onLoad(code);
          }}
        >
          {isLoading ? (
            <LoaderCircle aria-hidden="true" className="animate-spin motion-reduce:animate-none" />
          ) : (
            <Database aria-hidden="true" />
          )}
          {t("kyc.lookup.load")}
        </Button>
      </div>
      <div role="status" className="mt-4 space-y-1.5 empty:hidden">
        {status.kind === "loading" && <p>{t("kyc.lookup.loading", { code: status.code })}</p>}
        {status.kind === "missing" && (
          <p className="flex gap-2.5 font-semibold text-stamp">
            <UserRoundX aria-hidden="true" className="mt-0.5 size-5 shrink-0" />
            {t("kyc.lookup.missing", { code: status.code })}
          </p>
        )}
        {status.kind === "found" && loaded !== undefined && (
          <>
            {loaded.filled.length > 0 && (
              <p className="flex gap-2.5">
                <Database aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-engrave" />
                {t("kyc.lookup.filled", { fields: listLabels(loaded.filled) })}
              </p>
            )}
            {loaded.kept.length > 0 && (
              <p className="flex gap-2.5 font-semibold">
                <UserRoundCheck
                  aria-hidden="true"
                  className="mt-0.5 size-5 shrink-0 text-engrave"
                />
                {t("kyc.lookup.kept", { fields: listLabels(loaded.kept) })}
              </p>
            )}
          </>
        )}
      </div>
    </section>
  );
};
