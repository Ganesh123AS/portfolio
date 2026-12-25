export const demoIds = ["kyc-form"] as const;
export type DemoId = (typeof demoIds)[number];

export function isDemoId(value: string | undefined): value is DemoId {
  return demoIds.some((id) => id === value);
}
