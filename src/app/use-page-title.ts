import { useEffect } from "react";

export function toPageTitle(name: string): string {
  return `${name} | Ganesh Bhatt`;
}

export function usePageTitle(title: string): void {
  useEffect(() => {
    document.title = title;
  }, [title]);
}
