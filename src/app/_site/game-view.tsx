"use client";

import type { ReactElement } from "react";

import type { Game } from "@/core/content/types";
import type { InEveryLocale } from "@/core/locale";
import { GamePage } from "@/features/games";
import { I18nProvider } from "@/i18n/i18n-provider";
import type { LoadedMessages } from "@/i18n/load-messages";
import { useLocale } from "@/i18n/use-locale";

import { createGame } from "./games";
import { toPageTitle } from "./page-title";
import { usePageTitle } from "./use-page-title";

export interface GameContent {
  readonly game: Game;
  readonly messages: LoadedMessages;
}

export interface GameViewProps {
  readonly content: InEveryLocale<GameContent>;
}

export const GameView = ({ content }: GameViewProps): ReactElement => {
  const locale = useLocale();
  const { game, messages } = content[locale];
  usePageTitle(toPageTitle(game.name, game.search));
  return (
    <I18nProvider locale={locale} messages={messages}>
      <GamePage game={game}>{createGame(game.slug)}</GamePage>
    </I18nProvider>
  );
};
