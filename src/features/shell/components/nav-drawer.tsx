import {
  Briefcase,
  Download,
  FlaskConical,
  Gamepad2,
  House,
  Layers,
  type LucideIcon,
  Mail,
  Wrench,
} from "lucide-react";
import { type ReactElement, useState } from "react";
import { useTranslation } from "react-i18next";

import { cvFile } from "@/core/profile";
import { Button } from "@/shared/ui/button";
import { Sheet, SheetContent, SheetFooter, SheetHeader, SheetTitle } from "@/shared/ui/sheet";

import { navItems, type NavName } from "../nav-items";
import { NavLink } from "./nav-link";

const icons: Readonly<Record<NavName, LucideIcon>> = {
  home: House,
  work: Layers,
  lab: FlaskConical,
  games: Gamepad2,
  experience: Briefcase,
  skills: Wrench,
  contact: Mail,
};

const closingTime = 300;

export interface NavDrawerProps {
  readonly onClose: () => void;
}

export const NavDrawer = ({ onClose }: NavDrawerProps): ReactElement => {
  const { t } = useTranslation();
  const [isOpen, setIsOpen] = useState<boolean>(true);

  const close = (): void => {
    setIsOpen(false);
    setTimeout(onClose, closingTime);
  };

  return (
    <Sheet
      open={isOpen}
      onOpenChange={(isNowOpen) => {
        if (!isNowOpen) close();
      }}
    >
      <SheetContent
        aria-describedby={undefined}
        closeLabel={t("drawer.close")}
        className="w-[min(20rem,86vw)] gap-0 overflow-y-auto overscroll-contain"
      >
        <SheetHeader className="min-h-16 justify-center border-b px-5 py-3">
          <SheetTitle className="text-xl">{t("drawer.title")}</SheetTitle>
        </SheetHeader>
        <nav aria-label={t("nav.label")} className="p-3">
          <ul className="grid gap-1">
            {navItems.map(({ name, to }) => {
              const Icon = icons[name];
              return (
                <li key={name} className="relative">
                  <Icon
                    aria-hidden="true"
                    className="pointer-events-none absolute top-1/2 left-4 z-10 size-5 -translate-y-1/2 text-engrave"
                  />
                  <NavLink
                    href={to}
                    className="flex min-h-13 items-center rounded-lg pl-13 text-lg font-medium hover:bg-surface aria-[current=page]:bg-surface aria-[current=page]:font-bold"
                    onClick={close}
                  >
                    {t(`nav.${name}`)}
                  </NavLink>
                </li>
              );
            })}
          </ul>
        </nav>
        <SheetFooter className="border-t p-5">
          <Button asChild size="lg">
            <a href={cvFile} download>
              <Download aria-hidden="true" />
              {t("menu.cv")}
            </a>
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
};
