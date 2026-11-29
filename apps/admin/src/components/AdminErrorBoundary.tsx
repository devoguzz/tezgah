import React from 'react';
import { ErrorState } from '@tezgah/ui';

interface ErrorBoundaryState {
  error: Error | null;
}

export class AdminErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { error };
  }

  override render(): React.ReactNode {
    if (this.state.error) {
      return (
        <div className="min-h-screen bg-[var(--tz-bg-canvas)] p-[var(--tz-space-8)] flex items-center justify-center">
          <div className="max-w-lg w-full">
            <ErrorState
              title="Beklenmeyen Bir Uygulama Hatası Oluştu"
              description={this.state.error.message}
              retryLabel="Yeniden Dene"
              onRetry={() => this.setState({ error: null })}
            />
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
