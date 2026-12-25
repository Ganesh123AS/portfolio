import { type SubmitEvent, useState } from "react";

import {
  checkContactMessage,
  type ContactField,
  type ContactMessage,
  type ContactProblems,
} from "@/core/contact/contact-message";
import type { ContactResult } from "@/core/contact/contact-sender";

import { useContactSender } from "./contact-sender-context";

export type ContactFailure = Extract<ContactResult, { ok: false }>["reason"];

export type ContactStatus =
  | { readonly kind: "idle" }
  | { readonly kind: "sending" }
  | { readonly kind: "sent"; readonly email: string }
  | { readonly kind: "failed"; readonly reason: ContactFailure };

export interface ContactForm {
  readonly values: ContactMessage;
  readonly problems: ContactProblems;
  readonly status: ContactStatus;
  readonly trap: string;
  readonly setTrap: (value: string) => void;
  readonly change: (field: ContactField, value: string) => void;
  readonly submit: (event: SubmitEvent<HTMLFormElement>) => void;
  readonly startAgain: () => void;
}

const emptyMessage: ContactMessage = { name: "", email: "", message: "" };
const fieldOrder: readonly ContactField[] = ["name", "email", "message"];

function focusFirstProblem(form: HTMLFormElement, problems: ContactProblems): void {
  const field = fieldOrder.find((name) => problems[name] !== undefined);
  if (field === undefined) return;
  const element = form.elements.namedItem(field);
  if (element instanceof HTMLElement) element.focus();
}

export function useContactForm(): ContactForm {
  const sender = useContactSender();
  const [values, setValues] = useState<ContactMessage>(emptyMessage);
  const [problems, setProblems] = useState<ContactProblems>({});
  const [status, setStatus] = useState<ContactStatus>({ kind: "idle" });
  const [trap, setTrap] = useState<string>("");

  async function send(message: ContactMessage): Promise<void> {
    setStatus({ kind: "sending" });
    const result = await sender.send(message);
    if (result.ok) {
      setValues(emptyMessage);
      setStatus({ kind: "sent", email: message.email });
      return;
    }
    setStatus({ kind: "failed", reason: result.reason });
  }

  return {
    values,
    problems,
    status,
    trap,
    setTrap,
    change(field, value) {
      setValues((current) => ({ ...current, [field]: value }));
      setProblems(({ [field]: _solved, ...others }) => others);
    },
    submit(event) {
      event.preventDefault();
      if (status.kind === "sending") return;
      const check = checkContactMessage(values);
      if (!check.ok) {
        setProblems(check.problems);
        setStatus({ kind: "idle" });
        focusFirstProblem(event.currentTarget, check.problems);
        return;
      }
      setProblems({});
      if (trap !== "") {
        setStatus({ kind: "failed", reason: "unavailable" });
        return;
      }
      void send(check.message);
    },
    startAgain() {
      setStatus({ kind: "idle" });
    },
  };
}
