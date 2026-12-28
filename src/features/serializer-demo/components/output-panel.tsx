import { CircleX } from "lucide-react";
import type { ReactElement } from "react";
import { useTranslation } from "react-i18next";

import type { RoundTrip } from "@/core/serializer/round-trip";
import { formatNumber } from "@/i18n/numbers";
import { useLocale } from "@/i18n/use-locale";

import { serializerLabels, type SerializerName } from "../serializers";

export interface OutputPanelProps {
  readonly name: SerializerName;
  readonly trip: RoundTrip;
}

export const OutputPanel = ({ name, trip }: OutputPanelProps): ReactElement => {
  const { t } = useTranslation("lab");
  const locale = useLocale();
  const titleId = `output-${name}`;

  return (
    <section aria-labelledby={titleId}>
      <div className="flex flex-wrap items-baseline justify-between gap-x-6">
        <h2 id={titleId} className="text-xl font-bold">
          {t("serializer.output", { name: serializerLabels[name] })}
        </h2>
        {trip.text !== undefined && (
          <p className="text-ink-soft">
            {t("serializer.size", { number: formatNumber(trip.text.length, locale) })}
          </p>
        )}
      </div>
      {!trip.ok && (
        <div className="mt-3 text-stamp">
          <p className="flex gap-2 font-semibold">
            <CircleX aria-hidden="true" className="mt-1 size-4 shrink-0" />
            {t(`serializer.stopped.${trip.step}`)}
          </p>
          <code lang="en" className="block pl-6 font-mono text-sm break-words">
            {trip.message}
          </code>
        </div>
      )}
      {trip.text !== undefined && (
        <pre
          lang="en"
          className="mt-3 rounded-lg border bg-card p-4 font-mono text-sm break-all whitespace-pre-wrap"
        >
          {trip.text}
        </pre>
      )}
    </section>
  );
};
