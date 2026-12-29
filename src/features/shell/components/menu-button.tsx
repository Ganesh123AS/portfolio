import { Menu } from "lucide-react";
import { lazy, type ReactElement, Suspense, useState } from "react";
import { useTranslation } from "react-i18next";

import { Button } from "@/shared/ui/button";
import { ErrorBoundary } from "@/shared/ui/error-boundary";

import type * as DrawerModule from "./nav-drawer";

const loadDrawer = async (): Promise<{ default: typeof DrawerModule.NavDrawer }> => ({
  default: (await import("./nav-drawer")).NavDrawer,
});
const NavDrawer = lazy(loadDrawer);

export const MenuButton = (): ReactElement => {
  const { t } = useTranslation();
  const [isOpen, setIsOpen] = useState<boolean>(false);

  return (
    <>
      <Button
        variant="ghost"
        size="icon"
        aria-label={t("drawer.open")}
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        className="lg:hidden"
        onPointerDown={() => {
          void loadDrawer();
        }}
        onClick={() => {
          setIsOpen(true);
        }}
      >
        <Menu aria-hidden="true" className="size-6" />
      </Button>
      {isOpen && (
        <ErrorBoundary fallback={null}>
          <Suspense fallback={null}>
            <NavDrawer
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
