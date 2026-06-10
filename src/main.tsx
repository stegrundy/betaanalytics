import '@/index.css';

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { Toaster } from '@/components/ui/sonner';
import { AppRouter } from '@/router';

const queryClient = new QueryClient();

// QueryClientProvider is required for useQuery/useMutation — preserve it when rewriting this file.
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <Toaster richColors />
        <AppRouter />
      </QueryClientProvider>
    </ErrorBoundary>
  </StrictMode>,
);
