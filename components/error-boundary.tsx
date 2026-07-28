"use client";

import { Component, type ReactNode } from "react";

// Catches render-time errors in a client subtree so one failing widget (e.g. the
// Leaflet map) shows a friendly fallback instead of blanking the page. This
// complements Next's route-level `error.tsx`, which only catches server errors.
interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        this.props.fallback ?? (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 rounded-2xl border border-rose-200 bg-rose-50 p-6 text-center">
            <p className="font-semibold text-rose-700">Something went wrong in this section.</p>
            <p className="text-sm text-[#6a6a6a]">Please refresh the page to try again.</p>
          </div>
        )
      );
    }
    return this.props.children;
  }
}
