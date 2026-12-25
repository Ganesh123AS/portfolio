import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";

import { sampleForm } from "@tests/support/fixtures";
import { renderOnSite } from "@tests/support/render-on-site";

import type { ClientCode } from "../sample";
import { ClientLookup } from "./client-lookup";

const onLoad = vi.fn<(code: ClientCode) => void>();

test("asks for the chosen client", async () => {
  renderOnSite(
    <ClientLookup
      status={{ kind: "idle" }}
      definition={sampleForm}
      loaded={undefined}
      onLoad={onLoad}
    />,
  );
  await userEvent.selectOptions(screen.getByRole("combobox", { name: "Client code" }), "HDB-1043");
  await userEvent.click(screen.getByRole("button", { name: "Load client data" }));
  expect(onLoad).toHaveBeenCalledExactlyOnceWith("HDB-1043");
});

test("names the fields it filled and the ones it kept", () => {
  renderOnSite(
    <ClientLookup
      status={{ kind: "found" }}
      definition={sampleForm}
      loaded={{ filled: ["work", "employer"], kept: ["fullName"] }}
      onLoad={onLoad}
    />,
  );
  expect(screen.getByText("Filled from the client record: Work, Employer.")).toBeVisible();
  expect(screen.getByText("Kept what you had entered: Full name.")).toBeVisible();
});

test("explains that a client was not found", () => {
  renderOnSite(
    <ClientLookup
      status={{ kind: "missing", code: "HDB-9999" }}
      definition={sampleForm}
      loaded={undefined}
      onLoad={onLoad}
    />,
  );
  expect(screen.getByRole("status")).toHaveTextContent(/No client has the code HDB-9999/);
});
