import { cn } from "cn";
import type { ReactElement } from "react";

import { Badge } from "./badge";

export interface TagListProps {
  readonly tags: readonly string[];
  readonly className?: string;
}

export const TagList = ({ tags, className }: TagListProps): ReactElement | null => {
  if (tags.length === 0) return null;
  return (
    <ul className={cn("flex flex-wrap gap-2", className)}>
      {tags.map((tag) => (
        <li key={tag}>
          <Badge variant="outline" className="px-3 py-1 text-sm">
            {tag}
          </Badge>
        </li>
      ))}
    </ul>
  );
};
