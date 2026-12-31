/**
 * Suspense for a lazily loaded view, with a message instead of a blank page
 * when its code cannot be downloaded.
 */

import { Component, Suspense, type ReactNode } from 'react';
import { Button } from './Button';

interface LazyViewProps {
  children: ReactNode;
  /** Shown while loading */
  fallback?: ReactNode;
}

export class LazyView extends Component<LazyViewProps, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (this.state.failed) {
      return (
        <div role="alert" className="p-6 text-center space-y-3">
          <p>This part of the page did not load.</p>
          <Button onClick={() => window.location.reload()}>Reload</Button>
        </div>
      );
    }
    return <Suspense fallback={this.props.fallback ?? null}>{this.props.children}</Suspense>;
  }
}
