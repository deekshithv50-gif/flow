import { Component, ErrorInfo, ReactNode } from "react";

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    message: "",
  };

  public static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error.message || "Unexpected application error",
    };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("FreshMart ErrorBoundary:", error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-[#FBFDF9] p-6 text-[#14331F]">
          <div className="w-full max-w-md rounded-2xl border border-[#DCE6D9] bg-white p-8 shadow-sm">
            <h1 className="font-display text-2xl font-semibold">
              Something went wrong
            </h1>
            <p className="mt-2 text-sm text-[#476350]">{this.state.message}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-5 rounded-lg bg-[#1B6B3A] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#14532D] cursor-pointer"
            >
              Reload FreshMart
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
