import type { AnchorHTMLAttributes, ReactElement } from "react";
import { useSyncExternalStore } from "react";

const listeners = new Set<() => void>();
let current = "/";

export const goTo = (path: string): void => {
  current = path;
  for (const listener of listeners) listener();
};

const subscribe = (listener: () => void): (() => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

const readPathname = (): string => {
  return current.split("#")[0] ?? "/";
};

export class PageNotFound extends Error {
  constructor() {
    super("Page not found");
  }
}

interface NavigationModule {
  usePathname(): string;
  useRouter(): { readonly push: (path: string) => void };
  notFound(): never;
}

const router = { push: goTo };

export const navigationModule: NavigationModule = {
  usePathname: () => useSyncExternalStore(subscribe, readPathname, readPathname),
  useRouter: () => router,
  notFound: () => {
    throw new PageNotFound();
  },
};

interface FakeLinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  readonly href: string;
}

export const FakeLink = ({ href, children, onClick, ...props }: FakeLinkProps): ReactElement => {
  return (
    <a
      href={href}
      {...props}
      onClick={(event) => {
        onClick?.(event);
        event.preventDefault();
        goTo(href);
      }}
    >
      {children}
    </a>
  );
};
