import React from 'react';
import ThemeProvider from './contexts/ThemeContext';
import Login from './views/Login';
import { ToastProvider } from './contexts/ToastProvider';
import { QueryClientProvider, QueryClient } from "@tanstack/react-query"
import { HashRouter as Router, Route, Routes, Navigate } from 'react-router-dom'
import ROUTE_PATHS from './constants/route_paths';
import InsertNewProduct from './views/InsertNewProduct';
import Dashboard from './views/Dashboard';
import ProductsUnderTesting from './views/ProductsUnderTesting';
import WithdrawalList from './views/WithdrawalList';
import TestDetails from './views/TestDetails';
import StabilityReport from './views/StabilityReport';
import { AppLayout } from './layout/AppLayout';
import { AuthProvider } from './contexts/AuthProvider';
import { ProtectedRoute } from './components/auth/ProtectedRoute';
import { ErrorBoundary } from './components/ErrorBoundary';
import { RouteBoundary } from './components/RouteBoundary';
import { reportRenderError } from './utils/errorLogging';

const queryClient = new QueryClient();

function App() {
  return (
    <ErrorBoundary onError={reportRenderError}>
      <AppProviders>
        <Router>
          <AppLayout>
            <Routes>
              <Route path={ROUTE_PATHS.HOME} element={<Navigate to={ROUTE_PATHS.LOGIN} replace />} />
              <Route path={ROUTE_PATHS.LOGIN} element={<RouteBoundary><Login /></RouteBoundary>} />
              <Route path={ROUTE_PATHS.DASHBOARD} element={
                <ProtectedRoute>
                  <RouteBoundary><Dashboard /></RouteBoundary>
                </ProtectedRoute>
              } />
              <Route path={ROUTE_PATHS.INSERT_PRODUCT} element={
                <ProtectedRoute>
                  <RouteBoundary><InsertNewProduct /></RouteBoundary>
                </ProtectedRoute>
              } />
              <Route path={ROUTE_PATHS.PRODUCTS_UNDER_TESTING} element={
                <ProtectedRoute>
                  <RouteBoundary><ProductsUnderTesting /></RouteBoundary>
                </ProtectedRoute>
              } />
              <Route path={ROUTE_PATHS.WITHDRAWAL_LIST} element={
                <ProtectedRoute>
                  <RouteBoundary><WithdrawalList /></RouteBoundary>
                </ProtectedRoute>
              } />
              <Route path={ROUTE_PATHS.TEST_DETAILS} element={
                <ProtectedRoute>
                  <RouteBoundary><TestDetails /></RouteBoundary>
                </ProtectedRoute>
              } />
              <Route path={ROUTE_PATHS.STABILITY_REPORT} element={
                <ProtectedRoute>
                  <RouteBoundary><StabilityReport /></RouteBoundary>
                </ProtectedRoute>
              } />
              <Route path="*" element={<Navigate to={ROUTE_PATHS.DASHBOARD} replace />} />
            </Routes>
          </AppLayout>
        </Router>
      </AppProviders>
    </ErrorBoundary>
  );
}


function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider>
      <QueryClientProvider client={queryClient}>
        <ToastProvider>
          <AuthProvider>
              {children}
          </AuthProvider>
        </ToastProvider>
      </QueryClientProvider>
    </ThemeProvider>
  )
}

export default App;