import { createBrowserRouter, RouterProvider, Outlet } from 'react-router-dom';
import { ThemeToggle } from '@/components/ThemeToggle';
import { HomePage } from '@/pages/HomePage';
import { NotFound } from '@/pages/NotFound';
import { ErrorBoundary } from '@/components/ErrorBoundary';

// Determine the base path from the current URL for path-based proxy routing
const getBasename = () => {
  const pathname = window.location.pathname;
  const proxyMatch = pathname.match(/^(\/api(\/writer-agent)?\/proxy\/sandbox\/[^\/]+)/);
  return proxyMatch ? proxyMatch[1] : '/';
};

function AppLayout() {
  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <div className="absolute top-4 right-4 z-50">
        <ThemeToggle />
      </div>
      <main className="flex-1 flex flex-col">
        <Outlet />
      </main>
    </div>
  );
}

const router = createBrowserRouter(
  [
    {
      element: <AppLayout />,
      errorElement: <ErrorBoundary><NotFound /></ErrorBoundary>,
      children: [
        { path: '/', element: <HomePage /> },
        { path: '*', element: <NotFound /> },
      ],
    },
  ],
  { basename: getBasename() },
);

export function AppRouter() {
  return <RouterProvider router={router} />;
}