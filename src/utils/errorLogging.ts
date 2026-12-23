import { desktop } from '../platform/desktop';

function send(source: string, message: string, stack?: string) {
  try {
    desktop.logError({ source, message, stack });
  } catch {
    // logging must never throw
  }
}

export function reportRenderError(error: Error, componentStack?: string): void {
  console.error(error);
  send('render', error.message, `${error.stack ?? ''}${componentStack ? `\n${componentStack}` : ''}`);
}

export function installGlobalErrorHandlers(): () => void {
  const onError = (e: ErrorEvent) => {
    console.error(e.error ?? e.message);
    send('window', e.message, e.error?.stack);
  };
  const onRejection = (e: PromiseRejectionEvent) => {
    const reason = e.reason;
    console.error(reason);
    send('unhandledrejection', reason?.message ?? String(reason), reason?.stack);
  };
  window.addEventListener('error', onError);
  window.addEventListener('unhandledrejection', onRejection);
  return () => {
    window.removeEventListener('error', onError);
    window.removeEventListener('unhandledrejection', onRejection);
  };
}
