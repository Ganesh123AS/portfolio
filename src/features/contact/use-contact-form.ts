import { type SubmitEvent, useRef, useState } from "react";

import type {
  ContactCheck,
  ContactField,
  ContactMessage,
  ContactProblems,
} from "@/core/contact/contact-message";
import type { ContactResult } from "@/core/contact/contact-sender";
import { loadContactCheck } from "@/core/contact/load-contact-check";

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
  readonly prepare: () => void;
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
  const isChecking = useRef<boolean>(false);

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

  async function checkAndSend(form: HTMLFormElement): Promise<void> {
    let check: ContactCheck;
    try {
      const checkContactMessage = await loadContactCheck();
      check = checkContactMessage(values);
    } catch {
      setStatus({ kind: "failed", reason: "unavailable" });
      return;
    }
    if (!check.ok) {
      setProblems(check.problems);
      setStatus({ kind: "idle" });
      focusFirstProblem(form, check.problems);
      return;
    }
    setProblems({});
    if (trap !== "") {
      setStatus({ kind: "failed", reason: "unavailable" });
      return;
    }
    await send(check.message);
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
    prepare() {
      void loadContactCheck().catch(() => undefined);
    },
    submit(event) {
      event.preventDefault();
      if (status.kind === "sending" || isChecking.current) return;
      isChecking.current = true;
      void checkAndSend(event.currentTarget).finally(() => {
        isChecking.current = false;
      });
    },
    startAgain() {
      setStatus({ kind: "idle" });
    },
  };
}
