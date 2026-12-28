import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactElement } from "react";

export interface NavLinkProps {
  readonly href: `/${string}`;
  readonly className?: string;
  readonly onClick?: () => void;
  readonly children: string;
}

export const NavLink = ({ href, className, onClick, children }: NavLinkProps): ReactElement => {
  const pathname = usePathname();
  const isCurrent = pathname === href || (href !== "/" && pathname.startsWith(`${href}/`));
  return (
    <Link
      href={href}
      className={className}
      {...(onClick !== undefined && { onClick })}
      aria-current={isCurrent ? "page" : undefined}
    >
      {children}
    </Link>
  );
};
