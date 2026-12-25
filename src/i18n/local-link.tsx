import type { ReactElement } from "react";
import { Link, type LinkProps } from "react-router";

import { localizePath } from "@/core/locale";

import { useLocale } from "./use-locale";

export interface LocalLinkProps extends Omit<LinkProps, "to"> {
  /** A path without a language prefix, such as `/work/ordermesh` or `/#work`. */
  readonly to: `/${string}`;
}

/** A link that stays in the language the visitor is reading. */
export function LocalLink({ to, ...props }: LocalLinkProps): ReactElement {
  const locale = useLocale();
  const [pathname = "/", hash] = to.split("#");
  const target = localizePath(pathname, locale);
  return <Link to={hash === undefined ? target : `${target}#${hash}`} {...props} />;
}
