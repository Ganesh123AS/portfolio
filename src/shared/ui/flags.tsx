import type { ReactElement, SVGProps } from "react";

export type FlagProps = SVGProps<SVGSVGElement>;

/** Points of a star polygon, starting at the top. */
function star(
  cx: number,
  cy: number,
  rays: number,
  outerRadius: number,
  innerRadius: number,
): string {
  return Array.from({ length: rays * 2 }, (_, index) => {
    const radius = index % 2 === 0 ? outerRadius : innerRadius;
    const angle = (Math.PI * index) / rays - Math.PI / 2;
    const x = cx + radius * Math.cos(angle);
    const y = cy + radius * Math.sin(angle);
    return `${x.toFixed(2)},${y.toFixed(2)}`;
  }).join(" ");
}

/*
 * National flags keep their official colours in both themes, which is why they
 * are the one place outside theme/colors.ts where a colour is written down.
 */

export function NepalFlag(props: FlagProps): ReactElement {
  return (
    <svg viewBox="0 0 24 28" aria-hidden="true" focusable="false" {...props}>
      <path
        d="M2 1.5 L20.5 14 H9.5 L20.5 26.5 H2 Z"
        fill="#DC143C"
        stroke="#003893"
        strokeWidth="2"
        strokeLinejoin="miter"
      />
      <path d="M4.2 8.9 a3.3 3.3 0 0 0 6.6 0 a3.5 3.5 0 0 1 -6.6 0 Z" fill="#FFFFFF" />
      <polygon points={star(7.5, 9.2, 8, 2, 1.2)} fill="#FFFFFF" />
      <polygon points={star(7.2, 20.6, 12, 3.4, 2)} fill="#FFFFFF" />
    </svg>
  );
}

export function UnitedKingdomFlag(props: FlagProps): ReactElement {
  return (
    <svg viewBox="0 0 60 36" aria-hidden="true" focusable="false" {...props}>
      <path d="M0 0H60V36H0Z" fill="#012169" />
      <path d="M0 0 60 36M60 0 0 36" stroke="#FFFFFF" strokeWidth="7.2" />
      <path d="M0 0 60 36M60 0 0 36" stroke="#C8102E" strokeWidth="2.8" />
      <path d="M30 0V36M0 18H60" stroke="#FFFFFF" strokeWidth="12" />
      <path d="M30 0V36M0 18H60" stroke="#C8102E" strokeWidth="7.2" />
    </svg>
  );
}
