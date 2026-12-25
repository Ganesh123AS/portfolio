import type { Fields } from "@/core/serializer/round-trip";

export const lossyNames = [
  "middleName",
  "average",
  "change",
  "openedOn",
  "rates",
  "roles",
  "pattern",
  "reference",
  "branch",
] as const;

export const brokenNames = ["sameDay", "list", "badDate", "dottedKey"] as const;

export type SampleName = (typeof lossyNames)[number] | (typeof brokenNames)[number];

export interface Sample {
  readonly code: string;
  readonly create: () => unknown;
}

function createBranch(): object {
  const branch: { name: string; parent?: object } = { name: "Main" };
  branch.parent = branch;
  return branch;
}

function createList(): unknown[] {
  const list: unknown[] = [1];
  list.push(list);
  return list;
}

export const samples: Readonly<Record<SampleName, Sample>> = {
  middleName: { code: "undefined", create: () => undefined },
  average: { code: "NaN", create: () => Number.NaN },
  change: { code: "-0", create: () => -0 },
  openedOn: { code: 'new Date("2026-12-25")', create: () => new Date("2026-12-25") },
  rates: { code: 'new Map([["USD", 133.6]])', create: () => new Map([["USD", 133.6]]) },
  roles: {
    code: 'new Set(["maker", "checker"])',
    create: () => new Set(["maker", "checker"]),
  },
  pattern: { code: "/^HDB-\\d+$/i", create: () => /^HDB-\d+$/i },
  reference: { code: "9007199254740993n", create: () => 9007199254740993n },
  branch: { code: "branch.parent = branch", create: createBranch },
  sameDay: {
    code: "[day, day]",
    create: () => {
      const day = new Date("2026-12-25");
      return [day, day];
    },
  },
  list: { code: "list.push(list)", create: createList },
  badDate: { code: 'new Date("tomorrow")', create: () => new Date("tomorrow") },
  dottedKey: {
    code: '{ "a.b": undefined, a: { b: 1 } }',
    create: () => ({ "a.b": undefined, a: { b: 1 } }),
  },
};

export function createFields(names: readonly SampleName[]): Fields {
  return Object.fromEntries(names.map((name) => [name, samples[name].create()]));
}
