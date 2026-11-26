import { Component, type ErrorInfo, type ReactNode } from "react";

import { EntryCard } from "@/components/tw/generic/EntryCard";
import { Button } from "@/components/ui/button";
import i18n from "@/i18n/i18n";

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

/**
 * Última barreira da UI: um erro de render não deve deixar a tela em branco.
 * O botão recarrega a página, que é suficiente para o app local.
 */
export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false, message: "" };

  static getDerivedStateFromError(error: unknown): ErrorBoundaryState {
    return {
      hasError: true,
      message: error instanceof Error ? error.message : String(error),
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("Unhandled UI error", error, info);
  }

  render() {
    if (!this.state.hasError) return this.props.children;

    return (
      <EntryCard
        title={i18n.t("errorBoundary.title", { ns: "common" })}
        subtitle={this.state.message || i18n.t("errorBoundary.description", { ns: "common" })}
      >
        <Button className="w-full" onClick={() => window.location.reload()}>
          {i18n.t("errorBoundary.reload", { ns: "common" })}
        </Button>
      </EntryCard>
    );
  }
}
