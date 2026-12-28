import type { ReactElement } from "react";

import { describePage, type PageSeo } from "./seo";

export interface StructuredDataProps {
  readonly page: PageSeo;
}

export const StructuredData = ({ page }: StructuredDataProps): ReactElement => {
  const json = JSON.stringify(describePage(page)).replaceAll("<", "\\u003c");
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
};
