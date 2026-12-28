import { Moon, Sun } from "lucide-react";
import type { ReactElement } from "react";
import { useTranslation } from "react-i18next";

import { useTheme } from "@/shared/theme";
import { Button } from "@/shared/ui/button";

import { revealFrom } from "../reveal-from";

export const ThemeToggle = (): ReactElement => {
  const { t } = useTranslation();
  const { theme, setTheme } = useTheme();
  const isDark = theme === "dark";

  return (
    <Button
      size="icon"
      variant="ghost"
      aria-label={isDark ? t("theme.toLight") : t("theme.toDark")}
      onClick={(event) => {
        revealFrom(event.currentTarget, () => {
          setTheme(isDark ? "light" : "dark");
        });
      }}
    >
      {isDark ? <Sun className="size-5" /> : <Moon className="size-5" />}
    </Button>
  );
};
