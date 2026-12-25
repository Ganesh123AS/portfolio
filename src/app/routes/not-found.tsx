import type { MetaDescriptor } from "react-router";

import { hiddenPageMeta } from "../seo";

export { NotFound as default } from "@/features/shell";

export function meta(): MetaDescriptor[] {
  return hiddenPageMeta;
}
