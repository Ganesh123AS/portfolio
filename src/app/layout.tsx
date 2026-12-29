import "@/styles/app.css";

import anekLatin from "@fontsource-variable/anek-latin/files/anek-latin-latin-wdth-normal.woff2";
import plexLatin from "@fontsource-variable/ibm-plex-sans/files/ibm-plex-sans-latin-wght-normal.woff2";

import type { Metadata, Viewport } from "next";
import type { ReactElement, ReactNode } from "react";
import { preload } from "react-dom";

import { mainSite } from "@/composition/site";
import { defaultLocale, inEveryLocale } from "@/core/locale";
import { languageScript } from "@/i18n/language-store";
import { loadMessages } from "@/i18n/load-messages";
import { defaultTheme, themes } from "@/shared/theme/colors";
import { introScript } from "@/shared/theme/intro-script";
import { buildThemeCss } from "@/shared/theme/theme-css";
import { themeScript } from "@/shared/theme/theme-store";

import { siteUrl } from "./_site/seo";
import { SiteShell } from "./_site/site-shell";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "Ganesh Bhatt",
  icons: { icon: { url: "/icon.svg", type: "image/svg+xml" } },
};

export const viewport: Viewport = { themeColor: themes[defaultTheme].paper };

const messages = inEveryLocale((locale) => loadMessages(locale, ["common", "home", "caseStudy"]));

export interface RootLayoutProps {
  readonly children: ReactNode;
}

const firstFonts: readonly string[] = [anekLatin, plexLatin];

const RootLayout = ({ children }: RootLayoutProps): ReactElement => {
  for (const font of firstFonts) {
    preload(font, { as: "font", type: "font/woff2", crossOrigin: "anonymous" });
  }
  return (
    <html lang={defaultLocale} suppressHydrationWarning>
      <head>
        <style dangerouslySetInnerHTML={{ __html: buildThemeCss() }} />
        <script dangerouslySetInnerHTML={{ __html: themeScript + languageScript + introScript }} />
      </head>
      <body>
        <SiteShell messages={messages} mainSite={mainSite}>
          {children}
        </SiteShell>
      </body>
    </html>
  );
};

export default RootLayout;
