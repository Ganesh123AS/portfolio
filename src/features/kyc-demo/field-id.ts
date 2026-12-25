export function fieldId(path: string): string {
  return `kyc-${path.replaceAll(".", "-")}`;
}
