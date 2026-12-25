import { parse, stringify } from "delite-stringify";

import type { Serializer } from "@/core/serializer/round-trip";

export const serializerNames = ["json", "delite"] as const;
export type SerializerName = (typeof serializerNames)[number];

export const serializerLabels: Readonly<Record<SerializerName, string>> = {
  json: "JSON",
  delite: "delite-stringify",
};

export const serializers: Readonly<Record<SerializerName, Serializer>> = {
  json: {
    write: (value) => JSON.stringify(value),
    read: (text): unknown => JSON.parse(text),
  },
  delite: {
    write: (value) => stringify(value),
    read: (text) => parse<unknown>(text),
  },
};
