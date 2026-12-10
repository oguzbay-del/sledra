import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error.message || 'Beklenmeyen bir uygulama hatası oluştu.',
    };
  }

  componentDidCatch(error: Error) {
    console.error('AMS HYROX ErrorBoundary:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-light-background text-light-on-background flex items-center justify-center p-6">
          <div className="max-w-lg w-full bg-light-surface-container-lowest border-2 border-light-error rounded-md p-6 shadow-sm">
            <span className="inline-block px-2 py-0.5 rounded-sm bg-light-error-container text-light-on-error-container font-label text-label-sm uppercase tracking-wider font-bold">
              SİSTEM KORUMASI
            </span>
            <h1 className="font-headline text-headline-md mt-3">
              Bir işlem sırasında güvenlik veya veri hatası yakalandı
            </h1>
            <p className="text-body-md text-light-on-surface-variant mt-2 break-words">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-5 px-4 py-2.5 rounded-sm bg-signal-yellow text-on-signal-yellow font-label text-label-lg font-bold uppercase cursor-pointer"
            >
              Uygulamayı Yenile
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
