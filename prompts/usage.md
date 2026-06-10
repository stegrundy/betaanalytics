# Usage

## Built with
- React 19, React Router 6, ShadCN UI, Tailwind CSS 4, Lucide Icons, Vite, TypeScript
- TanStack Query for data fetching
- Cloudflare Workers (serving/server-side when needed)

## Getting Started

1. Build page components in `src/pages/`
2. Register routes in `src/router.tsx` and `src/components/app-sidebar.tsx`
3. Add API routes in `backend/index.ts` if needed

**Key files to modify:**

| File                             | Purpose                    |
| -------------------------------- | -------------------------- |
| `src/pages/*.tsx`                | Build page components      |
| `src/router.tsx`                 | Register routes            |
| `src/components/app-sidebar.tsx` | Add navigation links       |
| `backend/index.ts`              | Add API routes (optional)  |

## Styling
- Responsive, accessible
- Prefer ShadCN components; Tailwind utilities for custom parts
- Icons from `lucide-react`
- Use `framer-motion` for small interactions when needed

## Components
- Import from `@/components/ui/*` (ShadCN). Avoid reinventing components.
- See `src/components/COMPONENTS.md` for the full list of available components.

## Frontend Routing

React Router 6 in `src/router.tsx` with layout routes. Add routes to both `router.tsx` and `app-sidebar.tsx`.

```tsx
// In src/router.tsx, add to the children array:
{ path: '/users', element: <Users /> }
```

Page components live in `src/pages/`.

## Data Fetching

TanStack Query with `QueryClientProvider` configured in `src/main.tsx`.

```tsx
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

// Query
const { data, isLoading } = useQuery({
  queryKey: ['users'],
  queryFn: async () => {
    const res = await fetch('./_api/users');
    if (!res.ok) throw new Error('Failed to fetch');
    return (await res.json()).data;
  },
});

// Mutation with cache invalidation
const queryClient = useQueryClient();
const mutation = useMutation({
  mutationFn: async (name: string) => {
    const res = await fetch('./_api/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name }),
    });
    if (!res.ok) throw new Error('Failed to create');
    return (await res.json()).data;
  },
  onSuccess: () => queryClient.invalidateQueries({ queryKey: ['users'] }),
});
```

## Backend (optional)
- API routes go in `backend/index.ts`. Follow the existing Hono pattern.
- This template does NOT include a database. If user requests data persistence, use the full-stack-react template instead.
- **Response format**: `{ data: ... }` for success, `{ error: "message" }` for errors.
- **CRITICAL**: Always use relative URLs (`'./_api/...'`) for API calls.

## CRITICAL - Provider Chain
`main.tsx` wraps the app in `<QueryClientProvider>`. If you rewrite `main.tsx`, you MUST keep `<QueryClientProvider>` wrapping the router — dropping it causes "No QueryClient set" runtime errors for any component using `useQuery`/`useMutation`.

## CRITICAL - App Title
**Update `index.html` `<title>` tag** with a suitable app name based on what you're building. Generate a concise, descriptive title (e.g., "Recipe Finder", "Task Manager", "Weather Dashboard"). Don't leave it as the default "App".

## CRITICAL - Template Structure
- **Main page:** `src/pages/HomePage.tsx` - MODIFY this for single-view apps, don't create new pages
- **Layout:** `AppLayout` in `src/router.tsx` provides header (with ThemeToggle), sidebar, and wraps all routes — don't duplicate layout chrome in page components
- **Footer:** Keep "Made with ❤️ by WRITER" footer in the layout, not in individual pages
- **Routes:** Defined in `src/router.tsx` - only add new routes if app genuinely needs multiple pages

## Gotchas

1. **Never use `any`** — always use proper TypeScript types.
2. **Never leave unused imports** — every import must be used in the file.
3. **Never define React components inside other components** — define all components at module scope.
4. No Node.js APIs in Workers — use web standards.
5. React Compiler enabled — skip manual `useMemo`/`useCallback`.
6. TailwindCSS 4 uses Vite plugin, not PostCSS.
