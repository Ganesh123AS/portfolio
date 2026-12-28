import { Component, type ReactNode } from "react";

export interface SceneBoundaryProps {
  readonly fallback?: ReactNode;
  readonly children: ReactNode;
}

interface SceneBoundaryState {
  readonly hasFailed: boolean;
}

export class SceneBoundary extends Component<SceneBoundaryProps, SceneBoundaryState> {
  override state: SceneBoundaryState = { hasFailed: false };

  static getDerivedStateFromError(): SceneBoundaryState {
    return { hasFailed: true };
  }

  override render(): ReactNode {
    return this.state.hasFailed ? (this.props.fallback ?? null) : this.props.children;
  }
}
