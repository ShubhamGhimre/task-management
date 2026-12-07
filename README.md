# Task Dashboard

A responsive task dashboard with shareable filters, table/grid views, and optimistic create, edit, and delete flows backed by a browser-local mock API.

**Live demo:** `[add deployed URL here]`

**Light theme:** ![Dashboard in light theme](docs/screenshots/dashboard-light.png)
**Dark theme:** ![Dashboard in dark theme](docs/screenshots/dashboard-dark.png)

## Features

| Assessment area | What is implemented |
| --- | --- |
| Code quality and architecture | Feature-based `src/features/tasks` layers (api, hooks, components), shared UI kit, Zod-derived types, typed API client, route context, no server runtime |
| React and TypeScript | React 19, typed props/hooks, Zod-inferred domain types, generic `request<T>` with runtime response parsing |
| API integration and React Query | `queryOptions` + key factory, 30s stale time, 4xx-aware retry, abort signals, `keepPreviousData` pagination, route preloading, optimistic update/delete with rollback |
| Form handling and validation | React Hook Form + `zodResolver`, `onTouched` validation, server field errors mapped to fields, dirty-close guard, duplicate/submit guards |
| Performance and optimization | `memo`/`useCallback`/`useMemo`, `React.lazy` dialog chunk, scoped `useIsFetching` indicators, animation keying, reduced-motion support |
| Debouncing, throttling, and hooks | 400ms search debounce (`useDebounce`), 2s refresh throttle and 100ms scroll throttle (`useThrottledCallback`), URL-synced filter hook, reducer-based dialog hook |
| UI/UX and responsiveness | 320/768/1280 layouts, table on desktop and cards on mobile, skeleton/empty/error/stale states, light/dark themes, ARIA labels, focus-visible rings, toasts |
| Error handling and edge cases | `ApiError`, query error boundary with reset, route `errorComponent`, 404/422/500 paths, last-row-on-page step-back, page clamping, failure banner if MSW cannot register |
| Git practices and documentation | Conventional commit history, this README, hosting configs for Vercel and Netlify |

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
- **ESLint + TypeScript compiler** — lint and typecheck gates for local and CI use.

## Getting started

Prerequisites: Node.js 20+ and npm. A browser that allows service workers on `localhost` or HTTPS is required for the mock API.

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
| GET | `/api/tasks/:id` | Single task detail (404 when missing) |
| GET | `/api/users` | Assignee list |
| POST | `/api/tasks` | Create task (201, or 422 on validation/duplicate) |
| PATCH | `/api/tasks/:id` | Update task (or 404/422) |
| DELETE | `/api/tasks/:id` | Delete task (204, or 404) |

Demo triggers (all builds):

- A title that duplicates an existing task (case-insensitive, trimmed) returns **422** with a `title` field error.
- A title containing the word **fail** returns **500** to preview mutation error handling.
- Appending `?simulateError=1` to the dashboard URL forces the list request to return **500** and shows the retryable error state. It is stripped from the URL by the router but kept in the query key while active.

Data is seeded on first load and then persisted per browser in `localStorage` under `task-dashboard-mock-db-v1`. To reset: remove the key in browser DevTools (Application → Local Storage) or run `localStorage.removeItem('task-dashboard-mock-db-v1')` in the console, then reload. Each browser has its own independent copy; there is no shared server.

## Project structure

```text
src/
  routes/                    file routes, search validation, loaders, error/pending components
  components/                shared layout, states, theme, error boundary, dev-only devtools
  components/ui/             shadcn-style Base UI primitives
  features/tasks/
    api/                     HTTP client, Zod parsing, query keys, queryOptions, API functions
    hooks/                   query/mutation hooks, filters, dialogs, debounce
    components/              dashboard, filters, table/cards, dialogs, badges
    schemas.ts               form/search/API schemas and inferred types
  mocks/                     MSW handlers and localStorage-backed database
  lib/queryClient.ts         cache defaults and retry policy
  hooks/use-throttled-callback.ts  shared throttle primitive
public/                      service worker, favicon, Netlify redirects
```

## Technical decisions

- **Vite + TanStack Router over Next.js.** This is a client-only dashboard over a mock API: there is no server data to render, no SEO requirement, and no session/auth boundary. TanStack Router gives typed paths, validated search params, and loader preloading without an SSR runtime.
- **URL search params as the source of truth for filters.** `useTaskFilters` writes `search/status/priority/sortBy/order/page/pageSize` to the URL and `taskFiltersSchema` validates them with `.catch()` fallbacks. That makes views shareable, survives hard refresh, and makes browser back/forward behave correctly; API keys are derived from the same validated object.
- **React Query strategy.** `queryKeys.ts` is the only key factory, and `queryOptions()` functions carry keys, fetchers, and per-query settings. Pagination uses `keepPreviousData` so changing pages does not flash a skeleton. The route loader calls `ensureQueryData` so the first render has data, and `throwOnError` feeds the error boundary. Retries are disabled for 4xx (`ApiError.status`) and capped at one retry otherwise. Update/delete use `cancelQueries` + snapshot/rollback + cache/stat patching across all pages, followed by invalidation; create invalidates and resets to page 1 instead, because a newly created task has a server-generated id and ordering position that cannot be patched safely into every cached page.
- **`useQuery` + `keepPreviousData` for the list, Suspense for users and the dialog.** The list is the primary interactive surface: stale-while-revalidate keeps it usable while filters change, and a throwing query would blank the page on every 500. The assignee list is small, stable, and read once, so `useSuspenseUsers` with a 5-minute stale time is simpler; the heavy form dialog is `React.lazy` with a Suspense fallback so its ~55 KB chunk never loads until a user opens it.
- **Forms.** `taskFormSchema` (Zod) is the single source of truth for client validation, inferred input/output types, and mock-API validation. `zodResolver` supplies field errors; server-side `ApiError.fieldErrors` are mapped back with `setError` and focus moves to the first invalid field, so the same message appears regardless of which layer rejected the value.
- **Debounce vs throttle.** `useDebounce(localSearch, 400)` keeps typing responsive while limiting URL/query-key churn and cancelled fetches. `useThrottledCallback` is used on the 2s refresh button (leading edge: immediate feedback, no double refresh) and on 100ms scroll (trailing edge: continuous shadow updates without lag until scrolling stops).
- **Error handling layers.** `ApiError` carries status and field errors from `http.ts`; route `errorComponent` handles boot failures; `QueryErrorBoundary` combines `QueryErrorResetBoundary` so retry clears the query error state; the form shows a destructive alert for non-field errors plus toasts from mutations; a dismissible banner covers the case where the MSW service worker cannot register at all.
- **Performance.** `memo` is applied where props are stable (header, stats, results, rows, cards, filters), callbacks are memoized before crossing those boundaries, the user-name map is computed once, and `listKey` isolates row animations. Dialog state lives in its own reducer hook so opening a dialog never re-renders the table.
- **MSW in production.** The demo has no backend to deploy, so the worker ships with the static bundle and persists data in `localStorage`. In MSW v3 the unhandled-frame option is named `onUnhandledFrame: 'bypass'`; it is the renamed equivalent of `onUnhandledRequest: 'bypass'` in MSW v2. The limitation is that data is per-browser and cannot be shared between users or devices.

## Trade-offs and next steps

- No real backend: localStorage data is per-browser, non-collaborative, and lost when storage is cleared. A real API would replace `src/features/tasks/api/*` and remove MSW from the bundle.
- No automated tests or CI yet; verification is manual plus lint/typecheck/build. Next: Vitest + Testing Library for hooks/forms/handlers and Playwright for the create/edit/delete flows.
- TypeScript does not enable `strict`/`noUncheckedIndexedAccess`, and a few string-to-union casts remain at UI boundaries. Next: tighten incrementally with type-aware ESLint.
- Offset pagination only: no `useInfiniteQuery`, explicit `gcTime`, or virtualization (page size is 10). Next: infinite lists with `useInfiniteQuery` and windowing for large datasets.
- Create is invalidate-only rather than optimistic to avoid fabricating server ids; a real API with client-generated ids could make it optimistic.
- Motion uses Framer Motion `layout` on rows/cards; at much larger scales, CSS-only transitions would be cheaper.
- A deployed demo URL and real screenshots are placeholders to be filled in after hosting.
