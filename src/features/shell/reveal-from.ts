function canAnimate(): boolean {
  return (
    "startViewTransition" in document &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

export function revealFrom(source: HTMLElement, change: () => void): void {
  if (!canAnimate()) {
    change();
    return;
  }
  const root = document.documentElement;
  const { left, top, width, height } = source.getBoundingClientRect();
  root.style.setProperty("--reveal-x", `${left + width / 2}px`);
  root.style.setProperty("--reveal-y", `${top + height / 2}px`);
  root.dataset["reveal"] = "";
  const clear = (): void => {
    delete root.dataset["reveal"];
  };
  document.startViewTransition(change).finished.then(clear, clear);
}
