import React from 'react';
import { Card, CardBody, CardHeader } from './Card';
import { Button } from './Button';

type Props = {
  children: React.ReactNode;
};

type State = {
  hasError: boolean;
  message?: string;
};

export class ErrorBoundary extends React.Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(error: unknown): State {
    const message = error instanceof Error ? error.message : 'Unexpected error';
    return { hasError: true, message };
  }

  componentDidCatch(error: unknown) {
    // Keep this minimal; in production you'd send to monitoring.
    console.error(error);
  }

  render() {
    if (!this.state.hasError) return this.props.children;
    return (
      <div className="mx-auto max-w-2xl p-6">
        <Card>
          <CardHeader>
            <h1 className="text-xl font-extrabold tracking-tight">Something went wrong</h1>
          </CardHeader>
          <CardBody>
            <p className="text-sm text-slate-300">
              The UI hit an unexpected state. Refreshing usually fixes it.
            </p>
            {this.state.message ? (
              <pre className="mt-4 overflow-auto rounded-xl border border-slate-800 bg-slate-950 p-3 text-xs text-slate-200">
                {this.state.message}
              </pre>
            ) : null}
            <div className="mt-4 flex gap-2">
              <Button onClick={() => window.location.reload()}>Refresh</Button>
              <Button variant="secondary" onClick={() => this.setState({ hasError: false })}>
                Try again
              </Button>
            </div>
          </CardBody>
        </Card>
      </div>
    );
  }
}

