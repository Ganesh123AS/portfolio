import { BookOpen } from "lucide-react";
import { type ReactElement, useState } from "react";
import { useTranslation } from "react-i18next";

import { Button } from "@/shared/ui/button";

import type { AccountId } from "../accounts";
import type { ModuleProps } from "../module-contract";

export const RequestsModule = ({ account }: Pick<ModuleProps, "account">): ReactElement => {
  const { t } = useTranslation("lab");
  const [requests, setRequests] = useState<readonly AccountId[]>([]);
  return (
    <>
      <Button
        variant="outline"
        className="h-auto min-h-11 whitespace-normal"
        onClick={() => {
          setRequests((current) => [...current, account]);
        }}
      >
        <BookOpen aria-hidden="true" />
        {t("shell.askChequeBook")}
      </Button>
      {requests.length === 0 ? (
        <p className="mt-4 text-ink-soft">{t("shell.noRequests")}</p>
      ) : (
        <ol className="mt-4">
          {requests.map((id, index) => (
            <li key={index} className="border-t py-2.5">
              {t("shell.chequeBookFor", { account: t(`shell.accounts.${id}`) })}
            </li>
          ))}
        </ol>
      )}
    </>
  );
};
