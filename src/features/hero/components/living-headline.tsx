import { cn } from "cn";
import { type PointerEvent, type ReactElement, useRef } from "react";

import { useLocale } from "@/i18n/use-locale";

export interface LivingHeadlineProps {
  readonly id: string;
  readonly text: string;
  readonly className?: string;
}

const heaviest = 750;
const lightest = 180;
const reach = 230;

function weightAt(distance: number): number {
  const closeness = Math.max(0, 1 - distance / reach);
  return Math.round(heaviest - (heaviest - lightest) * closeness);
}

export function LivingHeadline({ id, text, className }: LivingHeadlineProps): ReactElement {
  const hasLetters = useLocale() === "en";
  const heading = useRef<HTMLHeadingElement>(null);

  function listLetters(): HTMLElement[] {
    return [...(heading.current?.querySelectorAll<HTMLElement>("[data-letter]") ?? [])];
  }

  function followPointer(event: PointerEvent): void {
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
  }

  function rest(): void {
    for (const letter of listLetters()) {
      letter.style.fontWeight = "";
      letter.style.width = "";
    }
  }

  return (
    <h1
      id={id}
      ref={heading}
      className={cn("hero-title", className)}
      onPointerMove={hasLetters ? followPointer : undefined}
      onPointerLeave={hasLetters ? rest : undefined}
    >
      {hasLetters ? (
        <>
          <span className="sr-only">{text}</span>
          <span aria-hidden="true">
            {text.split(" ").map((word, place) => (
              <span key={place}>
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
}
