# Task Dashboard

A responsive task dashboard with shareable filters, table/grid/Kanban views, quick status and priority updates, and optimistic task management backed by a browser-local mock API.

**Live demo:** https://task-management-sable-six-46.vercel.app/

**Repository:** https://github.com/ShubhamGhimre/task-management

**Light theme:** ![Dashboard in light theme](public/light_mode_demo.png)
**Dark theme:** ![Dashboard in dark theme](public/dark_mode_demo.png)

## Features

| Assessment area | What is implemented |
| --- | --- |
| Code quality and architecture | Feature-based `src/features/tasks` layers (api, hooks, components), shared UI kit, Zod-derived types, typed API client, route context, no server runtime |
| React and TypeScript | React 19, typed props/hooks, Zod-inferred domain types, generic `request<T>` with runtime response parsing |
| API integration and React Query | `queryOptions` + key factory, 60s stale time, 4xx-aware retry, abort signals, `keepPreviousData` pagination, route preloading, optimistic update/delete with rollback |
| Form handling and validation | React Hook Form + `zodResolver`, `onTouched` validation, server field errors mapped to fields, dirty-close guard, duplicate/submit guards |
| Performance and optimization | `memo`/`useCallback`/`useMemo`, `React.lazy` dialog chunks, scoped `useIsFetching` indicators, reduced-motion support |
| Debouncing, throttling, and hooks | 300ms search debounce (`useDebounce`), 2s refresh throttle and 100ms scroll throttle (`useThrottledCallback`), URL-synced filter hook, reducer-based dialog hook |
| UI/UX and responsiveness | 320px+ fluid layouts with `sm`/`md`/`lg` breakpoints, table and grid-card views across screen sizes, three-lane Kanban on desktop, skeleton/empty/error/stale states, light/dark themes, ARIA labels, focus-visible rings, toasts |
| Error handling and edge cases | `ApiError`, query error boundary with reset, route `errorComponent`, 404/422/500 paths, last-row-on-page step-back, page clamping, failure banner if MSW cannot register |
| Git practices and documentation | Conventional commit history, this README, hosting configs for Vercel and Netlify |

## Using the dashboard

- **Table view** shows task details in rows. Use the status and priority badges to change either value without opening the task form.
- **Grid view** shows the same tasks as cards.
- **Kanban view** is available on medium and larger screens and groups tasks into **To Do**, **In Progress**, and **Done** lanes. It is hidden on small screens, which use the card layout instead. Each Kanban card keeps the status and priority selectors plus the View, Edit, and Delete actions.
- Search, status/priority filters, and sorting apply to the selected view. Quick status and priority changes update optimistically and show a success toast; failed updates roll back and show an error.
- On desktop, the Kanban view requests up to 50 tasks at a time (the API's maximum page size) so the current 40-task demo fits on one board.

## Tech stack

- **Vite** — fast client-only build with simple static hosting and automatic code splitting.
- **React 19** — modern component model with stable hooks and concurrent rendering.
- **TypeScript** — compile-time contracts across API, hooks, routes, and components.
- **TanStack Router** — file-based, fully typed routes with validated URL search params and loader preloading.
- **TanStack Query** — server-state caching, invalidation, aborts, and optimistic updates without hand-rolled state.
- **React Hook Form** — uncontrolled form state with minimal re-renders and field-level validation.
- **Zod** — one schema set shared by forms, search params, API responses, and mock handlers.
- **MSW** — realistic browser-level REST API with no external backend to deploy.
- **Tailwind CSS v4 + Base UI** — token-driven styling and accessible primitives for dialogs, selects, and menus.
- **Framer Motion** — subtle list/dialog motion with a reduced-motion preference.
- **Sonner / lucide-react / date-fns** — toasts, icons, and date formatting/parsing.
- **ESLint + TypeScript compiler** — lint and typecheck checks during development.

## Getting started

Prerequisites: Node.js 22.12+ (Vite 8 also accepts 20.19+) and npm. A browser that allows service workers on `localhost` or HTTPS is required for the mock API.

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # typecheck + production bundle in dist/
npm run preview    # serve dist/ locally
npm run typecheck  # tsc -b --noEmit
npm run lint       # eslint .
```

## Mock API

MSW intercepts `/api/*` in the browser. Static files (`mockServiceWorker.js`, `favicon.svg`) are served normally, and all non-file routes fall back to `index.html` via `vercel.json` or `public/_redirects`.

| Method | Endpoint | Purpose |
| --- | --- | --- |
| GET | `/api/tasks` | Filtered, sorted, paginated list (`search`, `status`, `priority`, `sortBy`, `order`, `page`, `pageSize`) |
| GET | `/api/tasks/stats` | Total, in-progress, overdue, and done counts |
| GET | `/api/users` | Assignee list |
| POST | `/api/tasks` | Create task (201, or 422 on validation/duplicate) |
| PATCH | `/api/tasks/:id` | Update task (or 404/422) |
| DELETE | `/api/tasks/:id` | Delete task (204, or 404) |

Demo triggers (all builds):

- A title that duplicates an existing task (case-insensitive, trimmed) returns **422** with a `title` field error.
- A title containing the word **fail** returns **500** to preview mutation error handling.
- Appending `?simulateError=1` to the dashboard URL forces the list request to return **500** and shows the retryable error state. The flag stays in the URL so the failure is reproducible on refresh; remove it to recover.

Data is seeded on first load and then persisted per browser in `localStorage` under `task-dashboard-mock-db-v2`. To reset: remove the key in browser DevTools (Application → Local Storage) or run `localStorage.removeItem('task-dashboard-mock-db-v2')` in the console, then reload. Each browser has its own independent copy; there is no shared server.

If the app shows a "mock API unavailable" banner, the service worker could not register. Reload over `localhost` or HTTPS, check that `public/mockServiceWorker.js` is served, disable any extension that blocks service workers, and try a private window.

Deployment is handled by Vercel using the repository's `vercel.json`; Netlify users get the SPA fallback from `public/_redirects`. No environment variables are required.

## Project structure

```text
src/
  routes/                    file routes, search validation, loaders, error/pending components
  components/                shared layout, states, theme, error boundary, dev-only devtools
  components/ui/             shadcn-style Base UI primitives
  features/tasks/
    api/                     HTTP client, Zod parsing, query keys, queryOptions, API functions
    hooks/                   query/mutation hooks, filters, dialogs, debounce
    components/              dashboard, filters, table/cards/Kanban, dialogs, badges
    schemas.ts               form/search/API schemas and inferred types
    utils.ts                 date formatting and overdue helpers
  mocks/                     MSW handlers and localStorage-backed database
  lib/                       query client and mock API runtime
  hooks/use-throttled-callback.ts  shared throttle primitive
public/                      service worker, favicon, robots.txt, Netlify redirects
```

## Implementation approach

1. **Project setup:** created the basic file structure and the MSW browser worker (`mocks/browser.ts`).
2. **UI foundation:** set up shadcn components, then built a static version of the dashboard with light and dark themes.
3. **Data integration:** replaced the static data with calls to the MSW mock APIs.
4. **Filtering:** implemented the filters on top of the live data.
5. **UI consistency:** aligned styling across the filters and other components, and fixed the shadcn select styling and positioning.
6. **Performance:** optimized loading and rendering.
7. **Polish:** added small UI refinements and subtle animations.
8. **Task views:** added editable status and priority controls and a three-lane Kanban view alongside the table and grid.

## Technical decisions

- **Vite + TanStack Router over Next.js.** This is a client-only dashboard over a mock API: there is no server data to render, no SEO requirement, and no session/auth boundary. TanStack Router gives typed paths, validated search params, and loader preloading without an SSR runtime.
- **URL search params as the source of truth for filters.** `useTaskFilters` writes `search/status/priority/sortBy/order/page/pageSize` to the URL and `taskFiltersSchema` validates them with `.catch()` fallbacks. That makes views shareable, survives hard refresh, and makes browser back/forward behave correctly; API keys are derived from the same validated object.
- **React Query strategy.** `queryKeys.ts` is the only key factory, and `queryOptions()` functions carry keys, fetchers, and per-query settings. Pagination uses `keepPreviousData` so changing pages does not flash a skeleton. The route loader awaits `ensureQueryData` only when the list is not cached, so the first render has data and boot failures reach `errorComponent`; later filter navigations warm the cache without blocking, and list failures surface as a retryable error state. Retries are disabled for 4xx (`ApiError.status`) and capped at one retry otherwise. Update/delete use `cancelQueries` + snapshot/rollback + cache/stat patching across all pages, followed by invalidation; create invalidates and resets to page 1 instead, because a newly created task has a server-generated id and ordering position that cannot be patched safely into every cached page.
- **`useQuery` + `keepPreviousData` for lists, Suspense for dialogs.** The list is the primary interactive surface: stale-while-revalidate keeps it usable while filters change, and a failed query renders a retryable error state instead of blanking the page. Users are warmed by the route loader with a 5-minute stale time, and the list falls back to an `Unknown user` label if that request fails, so a secondary request never hides tasks. The create/edit form is `React.lazy` with a Suspense fallback and is preloaded only on intent (hover/focus/pointerdown); task detail and delete dialogs are also lazy-loaded.
- **Forms.** `taskFormSchema` (Zod) is the single source of truth for client validation, inferred input/output types, and mock-API validation. `zodResolver` supplies field errors; server-side `ApiError.fieldErrors` are mapped back with `setError` and focus moves to the first invalid field, so the same message appears regardless of which layer rejected the value.
- **Debounce vs throttle.** `useDebounce(localSearch, 300)` keeps typing responsive while limiting URL/query-key churn and cancelled fetches. `useThrottledCallback` is used on the 2s refresh button (leading edge: immediate feedback, no double refresh) and on 100ms scroll (trailing edge: continuous shadow updates without lag until scrolling stops).
- **Error handling layers.** `ApiError` carries status and field errors from `http.ts`; route `errorComponent` handles boot failures; `QueryErrorBoundary` combines `QueryErrorResetBoundary` so retry clears the query error state; the form shows a destructive alert for non-field errors plus toasts from mutations; a dismissible banner covers the case where the MSW service worker cannot register at all.
- **Performance.** `memo` is applied where props are stable (header, stats, results, rows, cards, filters), callbacks are memoized before crossing those boundaries, and the user-name map is computed once. Dialog code is lazy-loaded; mobile avoids mounting the hidden desktop table and skips entrance/count animations. Dialog state lives in its own reducer hook so opening a dialog never re-renders the table.
- **MSW in production.** The demo has no backend to deploy, so the worker ships with the static bundle and persists data in `localStorage`. In MSW v3 the unhandled-frame option is named `onUnhandledFrame: 'bypass'`; it is the renamed equivalent of `onUnhandledRequest: 'bypass'` in MSW v2. The limitation is that data is per-browser and cannot be shared between users or devices.

## Trade-offs and next steps

- No real backend: localStorage data is per-browser, non-collaborative, and lost when storage is cleared. A real API would replace `src/features/tasks/api/*` and remove MSW from the bundle.
- TypeScript enables `strict`, `strictNullChecks`, `noImplicitAny`, `strictFunctionTypes`, and `noUncheckedIndexedAccess`; UI boundary values are parsed through Zod or narrow helper functions instead of unchecked casts.
- Offset pagination only: no `useInfiniteQuery` or virtualization (the default page size is 10). The Kanban view requests up to 50 tasks, the API's maximum page size; larger boards would need board-specific pagination or infinite loading. Cache garbage collection is explicitly set to 5 minutes in `lib/queryClient.ts`. Next: infinite lists with `useInfiniteQuery` and windowing for large datasets.
- **Rich-text task descriptions:** replace the plain description textarea with a Tiptap editor, then define how its structured document content is validated, stored in the mock API, and rendered safely in task cards and details.
- **Kanban drag and drop:** let users move task cards between status lanes with pointer and keyboard-accessible drag-and-drop, applying the existing optimistic status update and rollback behavior.
- Create is invalidate-only rather than optimistic to avoid fabricating server ids; a real API with client-generated ids could make it optimistic.
- Framer Motion provides subtle entrance and hover animations; mobile skips entrance and counter animations to reduce startup work. At much larger scales, CSS-only transitions would be cheaper.
