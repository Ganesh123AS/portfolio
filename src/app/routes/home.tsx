import type { ReactElement } from "react";

import { contactSender } from "@/composition/contact";
import { homePageReader } from "@/composition/content";
import type { HomePage } from "@/core/content/types";
import { localeFromPathname } from "@/core/locale";
import { ContactSenderContext } from "@/features/contact";

import { createSection } from "../sections";
import type { Route } from "./+types/home";

export { reloadOnLanguageChange as shouldRevalidate } from "../reload-on-language-change";

export function loader({ url }: Route.LoaderArgs): HomePage {
  return homePageReader.getHomePage(localeFromPathname(url.pathname));
}

export function meta({ loaderData }: Route.MetaArgs): Route.MetaDescriptors {
  return [{ title: loaderData.title }, { name: "description", content: loaderData.description }];
}

export default function Home({ loaderData }: Route.ComponentProps): ReactElement {
  return (
    <ContactSenderContext value={contactSender}>
      {loaderData.sections.map((section) => createSection(section))}
    </ContactSenderContext>
  );
}
