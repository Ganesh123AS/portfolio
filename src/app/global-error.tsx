"use client";

import "@/styles/app.css";

import type { ReactElement } from "react";

import { buildThemeCss } from "@/shared/theme/theme-css";
import { Button } from "@/shared/ui/button";

const text = {
  title: "This page stopped working",
  body: "Reload the page to try again. If it keeps happening, please email me.",
  reload: "Reload the page",
} as const;

const GlobalError = (): ReactElement => {
  return (
    <html lang="en">
      <head>
        <title>{text.title}</title>
        <style dangerouslySetInnerHTML={{ __html: buildThemeCss() }} />
      </head>
      <body>
        <main role="alert" className="page py-24">
          <h1 className="section-title">{text.title}</h1>
          <p className="mt-4 mb-8 text-lg text-ink-soft">{text.body}</p>
          <Button
            onClick={() => {
              window.location.reload();
            }}
          >
            {text.reload}
          </Button>
        </main>
      </body>
    </html>
  );
};

export default GlobalError;
