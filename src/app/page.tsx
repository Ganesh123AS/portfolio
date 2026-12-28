import type { Metadata } from "next";
import type { ReactElement } from "react";

import { codeReader } from "@/composition/code";
import { homePageReader } from "@/composition/content";
import { defaultLocale, inEveryLocale } from "@/core/locale";

import { HomeView } from "./_site/home-view";
import { buildMetadata, type PageSeo } from "./_site/seo";
import { StructuredData } from "./_site/structured-data";

const page = inEveryLocale((locale) => homePageReader.getHomePage(locale));

const seo: PageSeo = {
  path: "/",
  name: "Home",
  title: page[defaultLocale].title,
  description: page[defaultLocale].description,
  kind: "profile",
};

export const metadata: Metadata = buildMetadata(seo);

const Home = (): ReactElement => {
  return (
    <>
      <StructuredData page={seo} />
      <HomeView page={page} code={codeReader.readColumns()} />
    </>
  );
};

export default Home;
