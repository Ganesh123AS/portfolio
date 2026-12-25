import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactElement } from "react";

export interface NavLinkProps {
  readonly href: `/${string}`;
  readonly className?: string;
  readonly children: string;
}

export function NavLink({ href, className, children }: NavLinkProps): ReactElement {
  const pathname = usePathname();
  const isCurrent = pathname === href || (href !== "/" && pathname.startsWith(`${href}/`));
  return (
    <Link href={href} className={className} aria-current={isCurrent ? "page" : undefined}>
      {children}
    </Link>
  );
}
