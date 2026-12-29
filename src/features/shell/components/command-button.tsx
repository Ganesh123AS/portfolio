import { Search } from "lucide-react";
import { lazy, type ReactElement, Suspense, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

import { Button } from "@/shared/ui/button";
import { ErrorBoundary } from "@/shared/ui/error-boundary";

const CommandMenu = lazy(async () => {
  const menu = await import("./command-menu");
  return { default: menu.CommandMenu };
});

export const CommandButton = (): ReactElement => {
  const { t } = useTranslation();
  const [isOpen, setIsOpen] = useState<boolean>(false);

  useEffect(() => {
    const openWithKeys = (event: KeyboardEvent): void => {
      if (event.key.toLowerCase() !== "k" || !(event.ctrlKey || event.metaKey)) return;
      event.preventDefault();
      setIsOpen(true);
    };
    window.addEventListener("keydown", openWithKeys);
    return () => {
      window.removeEventListener("keydown", openWithKeys);
    };
  }, []);

  return (
    <>
      <Button
        variant="ghost"
        aria-label={t("menu.open")}
        aria-keyshortcuts="Control+K Meta+K"
        aria-haspopup="dialog"
        className="px-2 lg:px-3"
        onClick={() => {
          setIsOpen(true);
        }}
      >
        <Search className="size-5" />
        <kbd className="font-mono text-sm text-ink-soft max-lg:hidden">Ctrl K</kbd>
      </Button>
      {isOpen && (
        <ErrorBoundary fallback={null}>
          <Suspense fallback={null}>
            <CommandMenu
              onClose={() => {
                setIsOpen(false);
              }}
            />
          </Suspense>
        </ErrorBoundary>
      )}
    </>
  );
};
