import { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  error: Error | null;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { error: null };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('Vexilla Studio runtime error:', error, info);
  }

  handleRecover = () => {
    this.setState({ error: null });
  };

  handleResetStorage = () => {
    try {
      localStorage.removeItem('vexilla_current_flag_v1');
    } catch {
      // ignore
    }
    window.location.reload();
  };

  render() {
    if (!this.state.error) {
      return this.props.children;
    }

    return (
      <div className="h-screen w-screen bg-[#0D0F14] text-slate-100 flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-[#151821] border border-[#2A303E] rounded-xl p-6 space-y-4 shadow-2xl">
          <div className="flex items-center gap-2.5 text-amber-400">
            <AlertTriangle className="w-5 h-5 shrink-0" />
            <h1 className="text-sm font-semibold">Vexilla Studio encountered an unexpected error</h1>
          </div>
          <p className="text-xs text-slate-400 leading-relaxed">
            {this.state.error.message || 'An SVG or rendering error occurred.'}
          </p>
          <div className="flex items-center gap-2 pt-1">
            <button
              type="button"
              onClick={this.handleRecover}
              className="px-3 py-1.5 rounded-md bg-[#E5A93C] hover:bg-[#F0B94D] text-[#0D0F14] text-xs font-bold"
            >
              Try Recover
            </button>
            <button
              type="button"
              onClick={this.handleResetStorage}
              className="px-3 py-1.5 rounded-md bg-[#1C202B] hover:bg-[#252A38] border border-[#2A303E] text-xs text-slate-200 flex items-center gap-1.5"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Workspace</span>
            </button>
          </div>
        </div>
      </div>
    );
  }
}
