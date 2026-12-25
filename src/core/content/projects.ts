import type { ProjectStatus } from "./types";

export function isPersonalProject({ status }: { readonly status: ProjectStatus }): boolean {
  return status === "public-code" || status === "in-development";
}
