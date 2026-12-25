import { Search } from "lucide-react";
import { type KeyboardEvent, type ReactElement, useEffect, useId, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { useLocation, useNavigate } from "react-router";

import { pageNames } from "@/core/content/pages";
import { localizePath, nextLocale } from "@/core/locale";
import { cvFile, email, github } from "@/core/profile";
import { useLocale } from "@/i18n/use-locale";
import { useTheme } from "@/shared/theme";

import { type Command, filterCommands } from "../commands";

export interface CommandMenuProps {
  readonly onClose: () => void;
}

function openLink(href: string, download?: string): void {
  const link = document.createElement("a");
  link.href = href;
  if (download !== undefined) link.download = download;
  link.click();
}

export function CommandMenu({ onClose }: CommandMenuProps): ReactElement {
  const { t } = useTranslation();
  const locale = useLocale();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { theme, setTheme } = useTheme();
  const dialog = useRef<HTMLDialogElement>(null);
  const listId = useId();
  const [query, setQuery] = useState<string>("");
  const [position, setPosition] = useState<number>(0);

  useEffect(() => {
    dialog.current?.showModal();
  }, []);

  const go = (path: string): void => {
    void navigate(path);
  };
  const commands: readonly Command[] = [
    ...(["home", ...pageNames] as const).map((name) => ({
      id: name,
      label: t(`nav.${name}`),
      run: () => {
        go(localizePath(name === "home" ? "/" : `/${name}`, locale));
      },
    })),
    {
      id: "cv",
      label: t("menu.cv"),
      run: () => {
        openLink(cvFile, "");
      },
    },
    {
      id: "email",
      label: t("menu.email"),
      run: () => {
        openLink(`mailto:${email}`);
      },
    },
    {
      id: "github",
      label: t("menu.github"),
      run: () => {
        openLink(github);
      },
    },
    {
      id: "theme",
      label: theme === "dark" ? t("theme.toLight") : t("theme.toDark"),
      run: () => {
        setTheme(theme === "dark" ? "light" : "dark");
      },
    },
    {
      id: "language",
      label: t("language.switch"),
      run: () => {
        go(localizePath(pathname, nextLocale(locale)));
      },
    },
  ];
  const matches = filterCommands(commands, query);
  const current = matches[position];

  function choose(command: Command): void {
    dialog.current?.close();
    command.run();
  }

  function handleKey(event: KeyboardEvent): void {
    if (event.key === "Enter" && current !== undefined) {
      event.preventDefault();
      choose(current);
      return;
    }
    const step = event.key === "ArrowDown" ? 1 : event.key === "ArrowUp" ? -1 : 0;
    if (step === 0 || matches.length === 0) return;
    event.preventDefault();
    const next = (position + step + matches.length) % matches.length;
    setPosition(next);
    document.getElementById(`${listId}-${matches[next]?.id ?? ""}`)?.scrollIntoView({
      block: "nearest",
    });
  }

  return (
    <dialog
      ref={dialog}
      aria-label={t("menu.open")}
      onClose={onClose}
      className="mx-auto mt-[12svh] w-[min(36rem,calc(100vw-2rem))] rounded-xl border bg-surface p-0 text-ink shadow-2xl backdrop:bg-plate-ink/70 motion-safe:animate-in motion-safe:duration-200 motion-safe:zoom-in-95"
    >
      <div className="flex items-center gap-3 border-b px-4">
        <Search aria-hidden="true" className="size-5 shrink-0 text-ink-soft" />
        <input
          type="text"
          role="combobox"
          aria-expanded="true"
          aria-controls={listId}
          aria-activedescendant={current && `${listId}-${current.id}`}
          aria-label={t("menu.search")}
          placeholder={t("menu.search")}
          autoComplete="off"
          value={query}
          className="min-h-14 w-full bg-transparent text-lg outline-none placeholder:text-ink-soft"
          onKeyDown={handleKey}
          onChange={(event) => {
            setQuery(event.target.value);
            setPosition(0);
          }}
        />
      </div>
      <div
        id={listId}
        role="listbox"
        aria-label={t("menu.open")}
        className="max-h-[55svh] overflow-y-auto p-2"
      >
        {matches.map((command) => (
          <button
            key={command.id}
            type="button"
            id={`${listId}-${command.id}`}
            role="option"
            tabIndex={-1}
            aria-selected={command === current}
            className="flex min-h-11 w-full items-center rounded-md px-3 text-left aria-selected:bg-panel aria-selected:text-on-panel hover:not-aria-selected:bg-line/40"
            onClick={() => {
              choose(command);
            }}
          >
            {command.label}
          </button>
        ))}
      </div>
      <p role="status" className="px-5 text-ink-soft not-empty:pb-5">
        {matches.length === 0 ? t("menu.empty") : ""}
      </p>
    </dialog>
  );
}
