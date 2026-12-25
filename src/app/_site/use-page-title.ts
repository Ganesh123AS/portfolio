import { useEffect } from "react";

export function usePageTitle(title: string): void {
  useEffect(() => {
    function keepTitle(): void {
      if (document.title !== title) document.title = title;
    }
    keepTitle();
    const observer = new MutationObserver(keepTitle);
    observer.observe(document.head, { childList: true, characterData: true, subtree: true });
    return () => {
      observer.disconnect();
    };
  }, [title]);
}
