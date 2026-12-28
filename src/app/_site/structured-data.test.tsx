import { render } from "@testing-library/react";
import { expect, test } from "vitest";

import { StructuredData } from "./structured-data";

test("describes the page for search engines and cannot close its own script", () => {
  const { container } = render(
    <StructuredData
      page={{
        path: "/work/legal-remit",
        name: "Legal Remit",
        title: "Legal Remit",
        description: "</script>",
        kind: "article",
      }}
    />,
  );
  const text = container.querySelector("script")?.textContent ?? "";
  expect(text).not.toContain("</script>");
  expect(JSON.parse(text)).toMatchObject({ "@context": "https://schema.org" });
  expect(text).toContain('"worksFor":{"@type":"Organization","name":"Ureka Systems"}');
  expect(text).toContain(
    '{"@type":"ListItem","position":2,"name":"Work","item":"https://bhattganesh.com.np/work"}',
  );
  expect(text).toContain('"position":3,"name":"Legal Remit"');
  expect(text).toContain('"https://www.linkedin.com/in/ganesh123as"');
});

test("lists the pages of a collection and describes a demo as a free application", () => {
  const page = { path: "/lab", name: "Lab", title: "Lab", description: "Demos." };
  const { container } = render(
    <>
      <StructuredData
        page={{ ...page, kind: "collection", items: [{ name: "KYC", path: "/lab/kyc-form" }] }}
      />
      <StructuredData page={{ ...page, path: "/lab/kyc-form", name: "KYC", kind: "demo" }} />
    </>,
  );
  const [collection, demo] = [...container.querySelectorAll("script")].map(
    (script) => script.textContent,
  );
  expect(collection).toContain('"url":"https://bhattganesh.com.np/lab/kyc-form"');
  expect(demo).toContain('"@type":"WebApplication","name":"KYC"');
});
