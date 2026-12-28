import type { ReactElement, ReactNode } from "react";

export interface CanvasProps {
  readonly children: ReactNode;
}

export const Canvas = ({ children }: CanvasProps): ReactElement => {
  return (
    <svg
      viewBox="0 0 400 240"
      fill="none"
      stroke="none"
      aria-hidden="true"
      focusable="false"
      className="drawing size-full font-mono"
    >
      {children}
    </svg>
  );
};
