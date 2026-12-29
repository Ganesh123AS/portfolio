import { RotateCcw, TriangleAlert } from "lucide-react";
import { Component, type ReactElement, type ReactNode } from "react";
import { useTranslation } from "react-i18next";

import { Button } from "./button";

export interface ErrorNoticeProps {
  readonly onRetry: () => void;
}

export const ErrorNotice = ({ onRetry }: ErrorNoticeProps): ReactElement => {
  const { t } = useTranslation("common");
  return (
    <div role="alert" className="page py-10">
      <div className="blueprint grid justify-items-center gap-3 rounded-xl border bg-surface px-6 py-12 text-center">
        <TriangleAlert aria-hidden="true" strokeWidth={1.5} className="size-12 text-engrave" />
        <p className="font-display text-3xl leading-tight font-bold text-balance">
          {t("error.part")}
        </p>
        <p className="max-w-[48ch] text-lg text-ink-soft">{t("error.partBody")}</p>
        <Button className="mt-3" onClick={onRetry}>
          <RotateCcw aria-hidden="true" />
          {t("error.retry")}
        </Button>
      </div>
    </div>
  );
};

export interface ErrorBoundaryProps {
  readonly fallback?: ReactNode;
  readonly children?: ReactNode;
}

interface ErrorBoundaryState {
  readonly failure: Error | null;
}

const isOldPage = ({ name, message }: Error): boolean =>
  name === "ChunkLoadError" || /dynamically imported module|Loading chunk/i.test(message);

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  override state: ErrorBoundaryState = { failure: null };

  static getDerivedStateFromError(reason: unknown): ErrorBoundaryState {
    return { failure: reason instanceof Error ? reason : new Error(String(reason)) };
  }

  readonly retry = (): void => {
    if (this.state.failure !== null && isOldPage(this.state.failure)) window.location.reload();
    else this.setState({ failure: null });
  };

  override render(): ReactNode {
    const { fallback, children } = this.props;
    if (this.state.failure === null) return children;
    return fallback === undefined ? <ErrorNotice onRetry={this.retry} /> : fallback;
  }
}
