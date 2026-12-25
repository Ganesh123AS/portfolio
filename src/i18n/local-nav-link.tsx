import type { ReactElement } from "react";
import { NavLink, type NavLinkProps } from "react-router";

import { localizePath } from "@/core/locale";

import { useLocale } from "./use-locale";

export interface LocalNavLinkProps extends Omit<NavLinkProps, "to"> {
  readonly to: `/${string}`;
}

export function LocalNavLink({ to, ...props }: LocalNavLinkProps): ReactElement {
  return <NavLink to={localizePath(to, useLocale())} {...props} />;
}
