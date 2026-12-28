import { type ReactElement, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";

import { makeRoundTrip, type RoundTrip } from "@/core/serializer/round-trip";

import { brokenNames, createFields, lossyNames, type SampleName } from "../samples";
import { type SerializerName, serializers } from "../serializers";
import { OutputPanel } from "./output-panel";
import { ResultTable } from "./result-table";
import { SamplePicker } from "./sample-picker";

const firstNames: readonly SampleName[] = ["middleName", "average", "openedOn", "rates", "roles"];
const allNames: readonly SampleName[] = [...lossyNames, ...brokenNames];

export const SerializerDemo = (): ReactElement => {
  const { t } = useTranslation("lab");
  const [chosen, setChosen] = useState<readonly SampleName[]>(firstNames);

  const fields = useMemo(() => createFields(chosen), [chosen]);
  const trips = useMemo<Readonly<Record<SerializerName, RoundTrip>>>(
    () => ({
      json: makeRoundTrip(serializers.json, fields),
      delite: makeRoundTrip(serializers.delite, fields),
    }),
    [fields],
  );

  const toggle = (name: SampleName, isChosen: boolean): void => {
    setChosen((current) =>
      allNames.filter((item) => (item === name ? isChosen : current.includes(item))),
    );
  };

  return (
    <>
      <p className="prose-width text-lg">{t("serializer.hint")}</p>
      <div className="mt-8 grid gap-x-12 gap-y-10 lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)]">
        <div className="space-y-8">
          <SamplePicker
            title={t("serializer.lossy")}
            names={lossyNames}
            chosen={chosen}
            onToggle={toggle}
          />
          <SamplePicker
            title={t("serializer.broken")}
            names={brokenNames}
            chosen={chosen}
            onToggle={toggle}
          />
        </div>
        <div className="min-w-0 space-y-10">
          {chosen.length === 0 ? (
            <p className="rounded-lg border bg-card p-6">{t("serializer.empty")}</p>
          ) : (
            <>
              <ResultTable fields={fields} trips={trips} />
              <OutputPanel name="json" trip={trips.json} />
              <OutputPanel name="delite" trip={trips.delite} />
            </>
          )}
        </div>
      </div>
    </>
  );
};
