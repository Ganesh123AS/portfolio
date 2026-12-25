import { render } from "@testing-library/react";
import { expect, test } from "vitest";

import { StructuredData } from "./structured-data";

test("describes the page for search engines and cannot close its own script", () => {
  const { container } = render(
    <StructuredData
      page={{ path: "/work", title: "Work", description: "</script>", kind: "page" }}
    />,
  );
  const text = container.querySelector("script")?.textContent ?? "";
  expect(text).not.toContain("</script>");
  expect(JSON.parse(text)).toMatchObject({ "@context": "https://schema.org" });
  expect(text).toContain("https://bhattganesh.com.np/work");
});
