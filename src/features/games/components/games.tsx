import Link from "next/link";
import { Play } from "lucide-react";
import type { ReactElement } from "react";
import { useTranslation } from "react-i18next";

import type { SectionProps } from "@/core/content/types";
import { Section } from "@/shared/ui/section";

import { gameIcons } from "../game-icons";

export const Games = ({ id, content }: SectionProps<"games">): ReactElement => {
  const { t } = useTranslation(["home", "common"]);
  return (
    <Section id={id} heading={content.heading} intro={content.intro}>
      <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
        {content.games.map((game) => {
          const Icon = gameIcons[game.slug];
          return (
            <li key={game.slug} className="rise">
              <Link
                href={`/games/${game.slug}`}
                className="invert-card group flex h-full flex-col rounded-xl border bg-surface"
              >
                <span className="blueprint grid h-40 place-items-center border-b">
                  <Icon
                    aria-hidden="true"
                    strokeWidth={1.25}
                    className="size-20 text-engrave group-hover:scale-110 group-hover:text-on-panel group-focus-visible:text-on-panel motion-safe:transition-transform motion-safe:duration-300"
                  />
                </span>
                <span className="flex grow flex-col p-6">
                  <span className="text-ink-soft">{t(`common:levels.${game.level}`)}</span>
                  <span className="mt-1 font-display text-3xl leading-tight font-bold text-balance">
                    {game.name}
                  </span>
                  <span className="mt-2 mb-6 text-lg leading-snug text-ink-soft">
                    {game.summary}
                  </span>
                  <span className="mt-auto flex items-center gap-2 text-lg font-semibold">
                    <Play aria-hidden="true" className="size-5 fill-current" />
                    {t("games.open")}
                  </span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </Section>
  );
};
