import { describeValue } from "./describe-value";

export interface Serializer {
  readonly write: (value: unknown) => string;
  readonly read: (text: string) => unknown;
}

export type RoundTrip =
  | { readonly ok: true; readonly text: string; readonly value: unknown }
  | {
      readonly ok: false;
      readonly step: "write" | "read";
      readonly text: string | undefined;
      readonly message: string;
    };

export type Verdict = "same" | "changed" | "lost" | "failed";

export interface FieldResult {
  readonly name: string;
  readonly verdict: Verdict;
  readonly after: string | undefined;
}

export type Fields = Readonly<Record<string, unknown>>;

function readMessage(error: unknown): string {
  const text = error instanceof Error ? error.message : describeValue(error);
  return text.split("\n")[0] ?? text;
}

export function makeRoundTrip({ write, read }: Serializer, fields: Fields): RoundTrip {
  let text: string | undefined;
  try {
    text = write(fields);
    return { ok: true, text, value: read(text) };
  } catch (error) {
    return {
      ok: false,
      step: text === undefined ? "write" : "read",
      text,
      message: readMessage(error),
    };
  }
}

export function judgeFields(fields: Fields, trip: RoundTrip): readonly FieldResult[] {
  return Object.entries(fields).map(([name, before]) => {
    if (!trip.ok) return { name, verdict: "failed", after: undefined };
    const { value } = trip;
    if (typeof value !== "object" || value === null || !Object.hasOwn(value, name)) {
      return { name, verdict: "lost", after: undefined };
    }
    const after = describeValue(Reflect.get(value, name));
    return { name, verdict: after === describeValue(before) ? "same" : "changed", after };
  });
}
