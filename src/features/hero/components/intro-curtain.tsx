import type { ReactElement } from "react";

export interface IntroCurtainProps {
  readonly name: string;
}

export const IntroCurtain = ({ name }: IntroCurtainProps): ReactElement => {
  return (
    <div
      aria-hidden="true"
      className="intro inverse pointer-events-none fixed inset-0 z-50 place-items-center overflow-hidden"
    >
      <p className="hero-title px-4 text-center font-display">
        {Array.from(name, (letter, place) => (
          <span
            key={place}
            className="whitespace-pre"
            style={{ animationDelay: `${place * 38}ms` }}
          >
            {letter}
          </span>
        ))}
      </p>
    </div>
  );
};
