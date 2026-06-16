import React, { Component, ErrorInfo, ReactNode } from 'react';
import { AlertTriangle } from 'lucide-react';

interface Props {
  children?: ReactNode;
}

interface State {
  hasError: boolean;
  error?: Error;
}

class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false
  };

  public static getDerivedStateFromError(error: Error): State {
    // Update state so the next render will show the fallback UI.
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("Uncaught error:", error, errorInfo);
    
    // Chunk load fail handler (occurs when a new deployment happens on Netlify/Vercel)
    const chunkFailedMessage = /Failed to fetch dynamically imported module/i;
    if (error.message && chunkFailedMessage.test(error.message)) {
      // Avoid infinite reload loop
      const hasReloaded = sessionStorage.getItem('chunk_fail_reload');
      if (!hasReloaded) {
        sessionStorage.setItem('chunk_fail_reload', 'true');
        window.location.reload();
      }
    }
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-stone-50 dark:bg-stone-950 p-6">
          <div className="bg-white dark:bg-stone-900 rounded-[2rem] p-8 md:p-12 shadow-2xl max-w-xl text-center border border-red-100 dark:border-red-900/30">
            <div className="w-20 h-20 bg-red-100 dark:bg-red-900/30 rounded-full flex items-center justify-center mx-auto mb-6">
              <AlertTriangle size={32} className="text-red-500" />
            </div>
            <h1 className="text-3xl font-black text-stone-900 dark:text-white mb-4">
              Oops! Something went wrong.
            </h1>
            <p className="text-stone-500 dark:text-stone-400 mb-8">
              We're sorry, but the application encountered an unexpected error. Please refresh the page or try again later.
            </p>
            <button
              onClick={() => window.location.reload()}
              className="bg-emerald-600 hover:bg-emerald-700 text-white px-8 py-3 rounded-xl font-bold transition-colors"
            >
              Refresh Page
            </button>
            
            {process.env.NODE_ENV === 'development' && this.state.error && (
              <div className="mt-8 p-4 bg-stone-100 dark:bg-stone-800 rounded-lg text-left overflow-auto text-xs font-mono text-red-500 dark:text-red-400 max-h-40">
                {this.state.error.toString()}
              </div>
            )}
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
