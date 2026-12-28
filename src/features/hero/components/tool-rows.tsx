import type { ReactElement } from "react";

const rows = [
  "React / Next.js / TypeScript / Micro-frontends / React Query / ",
  "Formik / Zod / WebRTC / Socket.io / Firebase / Tailwind CSS / ",
] as const;

export const ToolRows = (): ReactElement => {
  return (
    <div
      aria-hidden="true"
      className="overflow-hidden py-10 font-display text-6xl leading-tight font-bold whitespace-nowrap text-line uppercase md:text-8xl"
    >
      {rows.map((row) => (
        <p key={row} className="slide-row w-max">
          {row.repeat(3)}
        </p>
      ))}
    </div>
  );
};
