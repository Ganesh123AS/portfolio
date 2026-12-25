import { useEffect, useRef, useState } from "react";

import type { ClientRecord } from "@/core/kyc/client-data";

import type { ClientCode } from "./sample";

export type LookupStatus =
  | { readonly kind: "idle" }
  | { readonly kind: "loading"; readonly code: ClientCode }
  | { readonly kind: "found" }
  | { readonly kind: "missing"; readonly code: ClientCode };

export interface ClientLookup {
  readonly status: LookupStatus;
  readonly load: (code: ClientCode) => void;
}

export const lookupDelay = 900;

export function useClientLookup(
  find: (code: ClientCode) => ClientRecord | undefined,
  onFound: (record: ClientRecord) => void,
): ClientLookup {
  const [status, setStatus] = useState<LookupStatus>({ kind: "idle" });
  const timer = useRef<number | undefined>(undefined);

  useEffect(
    () => () => {
      window.clearTimeout(timer.current);
    },
    [],
  );

  return {
    status,
    load(code) {
      if (status.kind === "loading") return;
      setStatus({ kind: "loading", code });
      timer.current = window.setTimeout(() => {
        const record = find(code);
        if (record === undefined) {
          setStatus({ kind: "missing", code });
          return;
        }
        onFound(record);
        setStatus({ kind: "found" });
      }, lookupDelay);
    },
  };
}
