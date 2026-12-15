import { ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import { ErrorBoundary } from './ErrorBoundary';
import { reportRenderError } from '../utils/errorLogging';

export const RouteBoundary = ({ children }: { children: ReactNode }) => {
  const location = useLocation();
  return (
    <ErrorBoundary variant="route" resetKey={location.pathname} onError={reportRenderError}>
      {children}
    </ErrorBoundary>
  );
};
