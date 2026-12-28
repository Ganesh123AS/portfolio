import type { ReactElement } from "react";

import { createFieldFactory } from "@/factories/field-factory";
import {
  FileField,
  GroupField,
  KycDemo,
  NepaliDateField,
  SelectField,
  TextField,
} from "@/features/kyc-demo";

const createField = createFieldFactory({
  text: TextField,
  select: SelectField,
  "nepali-date": NepaliDateField,
  file: FileField,
  group: GroupField,
});

export const KycFormDemo = (): ReactElement => {
  return <KycDemo createField={createField} />;
};
