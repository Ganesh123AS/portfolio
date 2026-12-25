import { createContext, type ReactElement, use } from "react";

import type { FieldProps } from "@/core/kyc/field-props";
import type { FieldKind } from "@/core/kyc/form-definition";

export type RenderField = <K extends FieldKind>(
  config: { readonly kind: K } & FieldProps<K>,
) => ReactElement;

export const RenderFieldContext = createContext<RenderField | undefined>(undefined);

export function useRenderField(): RenderField {
  const renderField = use(RenderFieldContext);
  if (renderField === undefined) throw new Error("RenderFieldContext is missing");
  return renderField;
}
