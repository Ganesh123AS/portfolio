import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { ReactElement } from "react";

import { gameReader } from "@/composition/content";
import { gameIds } from "@/core/games/games";
import { defaultLocale, inEveryLocale, type Locale } from "@/core/locale";
import { loadMessages } from "@/i18n/load-messages";

import { type GameContent, GameView } from "../../_site/game-view";
import { toPageTitle } from "../../_site/page-title";
import { buildMetadata, type PageSeo } from "../../_site/seo";
import { StructuredData } from "../../_site/structured-data";

export const dynamicParams = false;

interface SlugParams {
  readonly slug: string;
}

export interface GameProps {
  readonly params: Promise<SlugParams>;
}

export const generateStaticParams = (): SlugParams[] => gameIds.map((slug) => ({ slug }));

const readContent = (locale: Locale, slug: string): GameContent => {
  const game = gameReader.getGame(locale, slug);
  if (game === undefined) notFound();
  return { game, messages: loadMessages(locale, ["common", "games"]) };
};

const describe = ({ game }: GameContent): PageSeo => ({
  path: `/games/${game.slug}`,
  name: game.name,
  title: toPageTitle(game.name, game.search),
  description: game.search?.description ?? game.summary,
  kind: "game",
});

export const generateMetadata = async ({ params }: GameProps): Promise<Metadata> =>
  buildMetadata(describe(readContent(defaultLocale, (await params).slug)));

const Game = async ({ params }: GameProps): Promise<ReactElement> => {
  const { slug } = await params;
  const content = inEveryLocale((locale) => readContent(locale, slug));
  return (
    <>
      <StructuredData page={describe(content[defaultLocale])} />
      <GameView content={content} />
    </>
  );
};

export default Game;
