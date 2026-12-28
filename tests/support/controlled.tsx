import { type ReactElement, useState } from "react";

export interface ControlledProps<T> {
  readonly start: T;
  readonly children: (value: T, change: (next: T) => void) => ReactElement;
}

export const Controlled = <T,>({ start, children }: ControlledProps<T>): ReactElement => {
  const [value, setValue] = useState<T>(start);
  return children(value, setValue);
};
