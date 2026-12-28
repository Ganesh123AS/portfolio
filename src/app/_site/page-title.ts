import type { SearchText } from "@/core/content/types";

export function toPageTitle(name: string, search?: SearchText): string {
  return search?.title ?? `${name} | Ganesh Bhatt`;
}
