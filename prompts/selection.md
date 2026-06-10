# Web App

Multi-page application with navigation and routing. No database included.

Use when:
- Apps with multiple pages/sections (e.g., Home, About, Settings)
- Content browsers or galleries
- Apps that display data from external APIs (weather, news, stocks)
- Documentation sites or help centers
- Apps where data doesn't need to be saved permanently

Avoid when:
- App needs to save or manage data (use Dashboard instead)
- Building dashboards with charts/reports from stored data (use Dashboard instead)
- CRUD applications (create, read, update, delete) (use Dashboard instead)
- User accounts or authentication needed (use Dashboard instead)
- Single page without navigation (use Landing Page instead)

Built with:
- React Router, ShadCN UI (60+ components), Tailwind CSS
- Lucide Icons, Zustand, React Hook Form, Zod
- ESLint, Vite, TypeScript
- Framer Motion for animations
