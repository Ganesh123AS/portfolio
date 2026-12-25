import "@/styles/app.css";

import type { ReactElement, ReactNode } from "react";
import { Links, Meta, Outlet, Scripts, ScrollRestoration } from "react-router";

import { defaultLocale } from "@/core/locale";
import { LanguageProvider } from "@/i18n/language-provider";
import { languageScript } from "@/i18n/language-store";
import { buildThemeCss, introScript, ThemeProvider, themeScript } from "@/shared/theme";

import type { Route } from "./+types/root";

export const links: Route.LinksFunction = () => [
  { rel: "icon", type: "image/svg+xml", href: "/icon.svg" },
];

export interface LayoutProps {
  readonly children: ReactNode;
}

export function Layout({ children }: LayoutProps): ReactElement {
  return (
    <html lang={defaultLocale} suppressHydrationWarning>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <style dangerouslySetInnerHTML={{ __html: buildThemeCss() }} />
        <script dangerouslySetInnerHTML={{ __html: themeScript + languageScript + introScript }} />
        <Meta />
        <Links />
      </head>
      <body>
        {children}
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

export default function App(): ReactElement {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <Outlet />
      </LanguageProvider>
    </ThemeProvider>
  );
}
