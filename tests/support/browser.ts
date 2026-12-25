import { act } from "@testing-library/react";
import { vi } from "vitest";

const watchers = new Set<FakeIntersectionObserver>();

class FakeIntersectionObserver {
  readonly #notify: (entries: readonly { readonly isIntersecting: boolean }[]) => void;

  constructor(notify: (entries: readonly { readonly isIntersecting: boolean }[]) => void) {
    this.#notify = notify;
  }

  observe(): void {
    watchers.add(this);
  }

  disconnect(): void {
    watchers.delete(this);
  }

  report(isIntersecting: boolean): void {
    this.#notify([{ isIntersecting }]);
  }
}

export function setInView(isInView: boolean): void {
  act(() => {
    for (const watcher of watchers) watcher.report(isInView);
  });
}

export function setReducedMotion(isReduced: boolean): void {
  vi.stubGlobal("matchMedia", () => ({ matches: isReduced }));
}

function addDialogMethods(): void {
  HTMLDialogElement.prototype.showModal = function showModal(): void {
    this.setAttribute("open", "");
    this.querySelector("input")?.focus();
  };
  HTMLDialogElement.prototype.close = function close(): void {
    this.removeAttribute("open");
    this.dispatchEvent(new Event("close"));
  };
  Element.prototype.scrollIntoView = vi.fn();
}

export function resetBrowser(): void {
  addDialogMethods();
  watchers.clear();
  localStorage.clear();
  document.documentElement.removeAttribute("data-theme");
  vi.stubGlobal("IntersectionObserver", FakeIntersectionObserver);
  setReducedMotion(false);
}
