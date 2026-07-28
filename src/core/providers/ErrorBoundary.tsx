import { Component, type ErrorInfo, type ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  public state: ErrorBoundaryState = { hasError: false };

  public static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  public componentDidCatch(error: Error, info: ErrorInfo): void {
    // Reason: en produccion esto se enviaria a un servicio de monitoreo (Sentry).
    // Nunca se loguean payloads de cliente aqui (cedulas, salarios, etc.).
    if (import.meta.env.DEV) {
      console.error('ErrorBoundary:', error, info.componentStack);
    }
  }

  public render(): ReactNode {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen flex-col items-center justify-center gap-4 p-6 text-center">
          <h1 className="text-2xl font-semibold">Algo salio mal</h1>
          <p className="text-muted-foreground">
            Ocurrio un error inesperado. Recarga la pagina para continuar.
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
          >
            Recargar
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
