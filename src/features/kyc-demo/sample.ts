import type { TFunction } from "i18next";

import type { ClientRecord } from "@/core/kyc/client-data";
import type { FormSource } from "@/core/kyc/form-definition";

type Translate = TFunction<"lab">;

export const clientCodes = ["HDB-1042", "HDB-1043", "HDB-9999"] as const;
export type ClientCode = (typeof clientCodes)[number];

export const extraFieldName = "panNumber";

export function createSampleForm(t: Translate): FormSource {
  return {
    title: t("kyc.sample.title"),
    fields: [
      { kind: "text", name: "fullName", label: t("kyc.sample.fullName"), required: true },
      {
        kind: "text",
        name: "phone",
        label: t("kyc.sample.phone"),
        pattern: "phone",
        required: true,
      },
      { kind: "text", name: "email", label: t("kyc.sample.email"), pattern: "email" },
      { kind: "nepali-date", name: "born", label: t("kyc.sample.born"), required: true },
      {
        kind: "select",
        name: "work",
        label: t("kyc.sample.work"),
        options: [t("kyc.sample.employed"), t("kyc.sample.business"), t("kyc.sample.student")],
        required: true,
      },
      {
        kind: "text",
        name: "employer",
        label: t("kyc.sample.employer"),
        required: true,
        showWhen: { field: "work", equals: t("kyc.sample.employed") },
      },
      { kind: "file", name: "citizenship", label: t("kyc.sample.citizenship"), required: true },
      {
        kind: "group",
        name: "nominees",
        label: t("kyc.sample.nominees"),
        most: 3,
        fields: [
          { kind: "text", name: "name", label: t("kyc.sample.nomineeName"), required: true },
          {
            kind: "select",
            name: "relation",
            label: t("kyc.sample.relation"),
            options: [t("kyc.sample.parent"), t("kyc.sample.spouse"), t("kyc.sample.sibling")],
          },
        ],
      },
    ],
  };
}

export function createExtraField(t: Translate): FormSource["fields"][number] {
  return { kind: "text", name: extraFieldName, label: t("kyc.sample.panNumber") };
}

export function findSampleClient(code: ClientCode, t: Translate): ClientRecord | undefined {
  switch (code) {
    case "HDB-1042":
      return {
        fullName: t("kyc.sample.firstClient"),
        phone: "000-0000-1042",
        email: "asha@example.com",
        born: "2050-04-12",
        work: t("kyc.sample.employed"),
        employer: t("kyc.sample.firstEmployer"),
        citizenship: "citizenship-on-record.pdf",
        nominees: [{ name: t("kyc.sample.firstNominee"), relation: t("kyc.sample.sibling") }],
      };
    case "HDB-1043":
      return {
        fullName: t("kyc.sample.secondClient"),
        phone: "000-0000-1043",
        born: "2061-09-28",
        work: t("kyc.sample.student"),
        nominees: [{ name: t("kyc.sample.secondNominee"), relation: t("kyc.sample.parent") }],
      };
    case "HDB-9999":
      return undefined;
  }
}
