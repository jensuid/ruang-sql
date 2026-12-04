import { Component, type ErrorInfo, type ReactNode } from 'react';
import { Button } from './components/button';

interface State {
  error: Error | null;
}

/** Last-resort guard: a render crash must never leave a blank page. */
export class AppErrorBoundary extends Component<{ children: ReactNode }, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    // Local-only diagnostics: keep the last error in sessionStorage for the next reload.
    try {
      sessionStorage.setItem(
        'lastError',
        JSON.stringify({ message: error.message, stack: error.stack, component: info.componentStack }),
      );
    } catch {
      // storage may be unavailable; the console still gets the error
    }
    console.error('Ruang SQL crashed', error, info);
  }

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div className="mx-auto flex min-h-dvh max-w-xl flex-col justify-center px-6 py-12">
        <p className="label-caps">Ruang SQL</p>
        <h1 className="mt-2 font-display text-[34px] leading-tight">Ada yang tidak terduga</h1>
        <p className="mt-3 text-[14px] leading-relaxed text-ink-2">
          Tampilan berhenti karena kesalahan di browser. Draft misi dan progres yang sudah tersimpan
          tidak hilang.
        </p>
        <pre className="mt-4 overflow-auto rounded-md border border-line bg-surface-2 p-3 font-mono text-[11px] text-ink-2">
          {this.state.error.message}
        </pre>
        <div className="mt-5 flex flex-wrap gap-2">
          <Button variant="primary" onClick={() => window.location.reload()}>
            Muat ulang
          </Button>
          <Button
            variant="secondary"
            onClick={() => {
              window.location.href = '/';
            }}
          >
            Kembali ke beranda
          </Button>
        </div>
      </div>
    );
  }
}
