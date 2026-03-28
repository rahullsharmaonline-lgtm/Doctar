import React from "react";
import ErrorMessage from "@/components/common/ErrorMessage";

type ErrorBoundaryProps = {
  children: React.ReactNode;
};

type ErrorBoundaryState = {
  hasError: boolean;
};

export default class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = {
    hasError: false,
  };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error: Error) {
    console.error("Application error boundary caught an error:", error);
  }

  handleReload = () => {
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="mx-auto max-w-3xl px-4 py-16">
          <ErrorMessage
            title="Unable to render this page"
            message="An unexpected UI error occurred. Reload the page to try again."
            actionLabel="Reload page"
            onAction={this.handleReload}
          />
        </div>
      );
    }

    return this.props.children;
  }
}
