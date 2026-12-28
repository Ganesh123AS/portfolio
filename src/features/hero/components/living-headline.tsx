import { cn } from "cn";
import { type PointerEvent, type ReactElement, useRef } from "react";

export interface LivingHeadlineProps {
  readonly id: string;
  readonly text: string;
  readonly className?: string;
}

const latinOnly = /^[\x20-\x7e]+$/;
const heaviest = 750;
const lightest = 180;
const reach = 230;

const weightAt = (distance: number): number => {
  const closeness = Math.max(0, 1 - distance / reach);
  return Math.round(heaviest - (heaviest - lightest) * closeness);
};

export const LivingHeadline = ({ id, text, className }: LivingHeadlineProps): ReactElement => {
  const hasLetters = latinOnly.test(text);
  const heading = useRef<HTMLHeadingElement>(null);

  const listLetters = (): HTMLElement[] => {
    return [...(heading.current?.querySelectorAll<HTMLElement>("[data-letter]") ?? [])];
  };

  const followPointer = (event: PointerEvent): void => {
    if (event.pointerType === "touch") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const letters = listLetters();
    const boxes = letters.map((letter) => letter.getBoundingClientRect());
    letters.forEach((letter, index) => {
      const box = boxes[index];
      if (box === undefined) return;
      const distance = Math.hypot(
        event.clientX - box.left - box.width / 2,
        event.clientY - box.top - box.height / 2,
      );
      if (letter.style.width === "") letter.style.width = `${box.width}px`;
      letter.style.fontWeight = String(weightAt(distance));
    });
  };

  const rest = (): void => {
    for (const letter of listLetters()) {
      letter.style.fontWeight = "";
      letter.style.width = "";
    }
  };

  return (
    <h1
      id={id}
      lang={hasLetters ? "en" : undefined}
      ref={heading}
      className={cn("hero-title", className)}
      onPointerMove={hasLetters ? followPointer : undefined}
      onPointerLeave={hasLetters ? rest : undefined}
    >
      {hasLetters ? (
        <>
          <span className="sr-only">{text}</span>
          <span aria-hidden="true" className="flex flex-col">
            {text.split(" ").map((word, place) => (
              <span key={place} className="lg:last:not-first:self-end">
                <span className="inline-block whitespace-nowrap">
                  {Array.from(word, (letter, index) => (
                    <span
                      key={index}
                      data-letter
                      className="living-letter inline-block text-center"
                    >
                      {letter}
                    </span>
                  ))}
                </span>{" "}
              </span>
            ))}
          </span>
        </>
      ) : (
        text
      )}
    </h1>
  );
};
