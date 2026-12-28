import { cn } from "cn";
import { Pause, Play } from "lucide-react";
import { type ReactElement, use, useState } from "react";
import { useTranslation } from "react-i18next";

import { Button } from "@/shared/ui/button";

import { CodeColumnsContext } from "../code-columns-context";

export const CodeRain = (): ReactElement => {
  const { t } = useTranslation("home");
  const codeColumns = use(CodeColumnsContext);
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const Icon = isPaused ? Play : Pause;

  return (
    <>
      <div
        aria-hidden="true"
        className={cn(
          "code-rain pointer-events-none absolute inset-0 flex justify-between gap-4 overflow-hidden px-4 font-mono text-[0.625rem] leading-4 text-plate-soft select-none",
          isPaused && "code-rain-paused",
        )}
      >
        {codeColumns.map((code) => (
          <div
            key={code}
            className="code-column min-w-0 flex-1 self-start overflow-hidden max-sm:nth-3:hidden"
          >
            <pre className="pb-5">{code}</pre>
            <pre className="pb-5">{code}</pre>
          </div>
        ))}
      </div>
      <Button
        variant="ghost"
        aria-label={isPaused ? t("hero.playCode") : t("hero.pauseCode")}
        className="absolute right-2 bottom-2 z-10 px-3 text-plate motion-reduce:hidden"
        onClick={() => {
          setIsPaused(!isPaused);
        }}
      >
        <Icon className="size-4" />
      </Button>
    </>
  );
};
