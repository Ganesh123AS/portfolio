import type { ReactElement } from "react";
import { useTranslation } from "react-i18next";

import { describeValue } from "@/core/serializer/describe-value";
import { type Fields, judgeFields, type RoundTrip } from "@/core/serializer/round-trip";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/shared/ui/table";

import { serializerLabels, type SerializerName, serializerNames } from "../serializers";
import { VerdictLabel } from "./verdict-label";

export interface ResultTableProps {
  readonly fields: Fields;
  readonly trips: Readonly<Record<SerializerName, RoundTrip>>;
}

export const ResultTable = ({ fields, trips }: ResultTableProps): ReactElement => {
  const { t } = useTranslation("lab");
  const results = serializerNames.map((name) => ({
    name,
    fields: judgeFields(fields, trips[name]),
  }));

  return (
    <section aria-labelledby="result-title">
      <h2 id="result-title" className="text-2xl font-bold">
        {t("serializer.result")}
      </h2>
      <Table className="mt-3 table-fixed" aria-labelledby="result-title">
        <TableHeader>
          <TableRow>
            <TableHead className="whitespace-normal">{t("serializer.value")}</TableHead>
            {serializerNames.map((name) => (
              <TableHead key={name} className="whitespace-normal">
                {serializerLabels[name]}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {Object.entries(fields).map(([field, value], row) => (
            <TableRow key={field}>
              <TableHead scope="row" className="py-3 align-top font-normal whitespace-normal">
                <span className="block font-semibold break-words">{field}</span>
                <code className="font-mono text-sm break-words text-ink-soft">
                  {describeValue(value)}
                </code>
              </TableHead>
              {results.map(({ name, fields: judged }) => {
                const result = judged[row];
                return (
                  <TableCell key={name} className="py-3 align-top whitespace-normal">
                    {result && <VerdictLabel verdict={result.verdict} />}
                    {result?.verdict === "changed" && (
                      <code className="font-mono text-sm break-words">{result.after}</code>
                    )}
                  </TableCell>
                );
              })}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </section>
  );
};
