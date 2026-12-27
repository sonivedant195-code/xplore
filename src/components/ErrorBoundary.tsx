import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    errorMessage: '',
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, errorMessage: error.message || 'Unknown Aunty Exception' };
  }

  public componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Rishta.exe fatal exception:', error, info);
  }

  private handleReload = () => {
    this.setState({ hasError: false, errorMessage: '' });
    window.location.href = '/';
  };

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#0000AA] text-white font-exe flex items-center justify-center p-6 crt-scanlines">
          <div className="max-w-2xl w-full space-y-5">
            <div className="inline-block bg-[#C0C0C0] text-[#0000AA] px-3 py-1 text-xl tracking-wider">
              Rishta.exe
            </div>
            <p className="text-2xl leading-relaxed">
              A fatal exception <span className="text-gold">SHARMAJI_0x0000CHAI</span> has occurred
              at C:\Mandap\Hearts.dll. Even the pandit ji is confused.
            </p>
            <div className="border border-white/40 bg-black/25 p-4 text-lg break-words">
              {this.state.errorMessage}
            </div>
            <p className="text-xl text-white/85">
              * Press the button below to restart the shaadi portal. Your biodata stays safe in
              localStorage.
            </p>
            <button
              type="button"
              onClick={this.handleReload}
              className="win98-button text-xl px-5 py-2"
            >
              Restart Rishta.exe
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
