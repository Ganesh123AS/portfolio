import { z } from "zod";

const name = z.string().regex(/^[a-z][A-Za-z0-9]*$/);
const label = z.string().trim().min(1);

const conditionSchema = z.strictObject({ field: name, equals: z.string() }).readonly();

const base = {
  name,
  label,
  required: z.boolean().default(false),
  showWhen: conditionSchema.optional(),
};

const textField = z.strictObject({
  ...base,
  kind: z.literal("text"),
  pattern: z.enum(["any", "email", "phone"]).default("any"),
});
const selectField = z.strictObject({
  ...base,
  kind: z.literal("select"),
  options: z.array(label).min(1).readonly(),
});
const dateField = z.strictObject({ ...base, kind: z.literal("nepali-date") });
const fileField = z.strictObject({ ...base, kind: z.literal("file") });

const simpleFieldSchema = z.discriminatedUnion("kind", [
  textField,
  selectField,
  dateField,
  fileField,
]);

const groupField = z.strictObject({
  ...base,
  kind: z.literal("group"),
  most: z.number().int().min(1).max(10).default(3),
  fields: z.array(simpleFieldSchema).min(1).readonly(),
});

const fieldSchema = z.discriminatedUnion("kind", [
  textField,
  selectField,
  dateField,
  fileField,
  groupField,
]);

export const formDefinitionSchema = z
  .strictObject({ title: label, fields: z.array(fieldSchema).min(1).readonly() })
  .refine(
    ({ fields }) => new Set(fields.map((field) => field.name)).size === fields.length,
    "Two fields have the same name",
  );

export type FormDefinition = Readonly<z.infer<typeof formDefinitionSchema>>;
export type SimpleField = z.infer<typeof simpleFieldSchema>;
export type FormField = z.infer<typeof fieldSchema>;
export type FieldKind = FormField["kind"];
export type FieldOfKind<K extends FieldKind> = Extract<FormField, { kind: K }>;

const editableDefinition = z.looseObject({ fields: z.array(z.unknown()) });

export function addField(json: string, field: z.input<typeof fieldSchema>): string {
  const definition = editableDefinition.parse(JSON.parse(json));
  return JSON.stringify({ ...definition, fields: [...definition.fields, field] }, null, 2);
}

export type FormSource = z.input<typeof formDefinitionSchema>;

export type DefinitionCheck =
  | { readonly ok: true; readonly definition: FormDefinition }
  | { readonly ok: false; readonly problem: string };

export function readFormDefinition(json: string): DefinitionCheck {
  let content: unknown;
  try {
    content = JSON.parse(json);
  } catch (error) {
    return { ok: false, problem: error instanceof Error ? error.message : String(error) };
  }
  const result = formDefinitionSchema.safeParse(content);
  if (result.success) return { ok: true, definition: result.data };
  const [issue] = result.error.issues;
  const place = issue?.path.join(".") ?? "";
  const message = issue?.message ?? "";
  return { ok: false, problem: place === "" ? message : `${place}: ${message}` };
}
