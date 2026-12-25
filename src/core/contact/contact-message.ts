import * as z from "zod/mini";

export const contactProblems = ["name", "email", "messageShort", "messageLong"] as const;
export type ContactProblem = (typeof contactProblems)[number];

export const messageLimits = { min: 10, max: 4000 } as const;

export const contactMessageSchema = z.object({
  name: z.string().check(z.trim(), z.minLength(1, "name"), z.maxLength(120, "name")),
  email: z.string().check(z.trim(), z.maxLength(254, "email"), z.email("email")),
  message: z
    .string()
    .check(
      z.trim(),
      z.minLength(messageLimits.min, "messageShort"),
      z.maxLength(messageLimits.max, "messageLong"),
    ),
});

export type ContactMessage = Readonly<z.infer<typeof contactMessageSchema>>;
export type ContactField = keyof ContactMessage;
export type ContactProblems = Readonly<Partial<Record<ContactField, ContactProblem>>>;

export type ContactCheck =
  | { readonly ok: true; readonly message: ContactMessage }
  | { readonly ok: false; readonly problems: ContactProblems };

function isContactField(value: PropertyKey | undefined): value is ContactField {
  return value === "name" || value === "email" || value === "message";
}

function isContactProblem(value: string): value is ContactProblem {
  return contactProblems.some((problem) => problem === value);
}

export function checkContactMessage(input: ContactMessage): ContactCheck {
  const result = contactMessageSchema.safeParse(input);
  if (result.success) return { ok: true, message: result.data };

  const problems: Partial<Record<ContactField, ContactProblem>> = {};
  for (const { path, message } of result.error.issues) {
    const [field] = path;
    if (isContactField(field) && isContactProblem(message)) problems[field] ??= message;
  }
  return { ok: false, problems };
}
