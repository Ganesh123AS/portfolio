import type { ReactElement } from "react";
import { useTranslation } from "react-i18next";

import { useTheme } from "@/shared/theme";
import { Button } from "@/shared/ui/button";
import { MoonIcon, SunIcon } from "@/shared/ui/icons";

export function ThemeToggle(): ReactElement {
  const { t } = useTranslation();
  const { theme, setTheme } = useTheme();
  const isDark = theme === "dark";

  return (
    <Button
      size="icon"
      variant="quiet"
      aria-label={isDark ? t("theme.toLight") : t("theme.toDark")}
      onClick={() => {
        setTheme(isDark ? "light" : "dark");
      }}
    >
      {isDark ? <SunIcon className="size-5" /> : <MoonIcon className="size-5" />}
    </Button>
  );
}
