import { z } from 'zod'
import {
  taskPrioritySchema,
  taskSchema,
  taskStatusSchema,
  userSchema,
  type Task,
  type TaskFormValues,
  type TaskPriority,
  type TaskStatus,
  type User,
} from '@/features/tasks/schemas'

const DB_STORAGE_KEY = 'task-dashboard-mock-db-v1'

const SEED_USERS: User[] = [
  {
    id: 'user-1',
    name: 'Aarav Shrestha',
    email: 'aarav.shrestha@taskdash.dev',
  },
  {
    id: 'user-2',
    name: 'Sita Gurung',
    email: 'sita.gurung@taskdash.dev',
  },
  {
    id: 'user-3',
    name: 'Bikash Tamang',
    email: 'bikash.tamang@taskdash.dev',
  },
  {
    id: 'user-4',
    name: 'Pratiksha Adhikari',
    email: 'pratiksha.adhikari@taskdash.dev',
  },
  {
    id: 'user-5',
    name: 'Rohan Maharjan',
    email: 'rohan.maharjan@taskdash.dev',
  },
  {
    id: 'user-6',
    name: 'John Doe',
    email: 'john.doe@taskdash.dev',
  },
]

interface SeedTemplate {
  title: string
  description: string
  status: TaskStatus
  priority: TaskPriority
  dueDate: string
  assignedUserId: string
}

const SEED_TEMPLATES: SeedTemplate[] = [
  {
    title: 'Audit API rate-limit headers on public gateway routes',
    description:
      'Verify X-RateLimit-* headers and retry-after intervals before the v2 partner launch.',
    status: 'in_progress',
    priority: 'high',
    dueDate: '2026-12-03',
    assignedUserId: 'user-1',
  },
  {
    title: 'Add empty and retry fallbacks for billing portal',
    description:
      'Handle failed invoice fetches and accounts without an active workspace subscription.',
    status: 'todo',
    priority: 'medium',
    dueDate: '2026-12-11',
    assignedUserId: 'user-2',
  },
  {
    title: 'Rotate webhook HMAC signing secrets across EU cluster',
    description:
      'Provision dual-valid keys and notify integration partners 72 hours ahead of cutover.',
    status: 'todo',
    priority: 'high',
    dueDate: '2026-12-05',
    assignedUserId: 'user-3',
  },
  {
    title: 'Publish Q4 sprint retrospective notes',
    description:
      'Document velocity trends, incident follow-ups, and Q1 developer tooling priorities.',
    status: 'done',
    priority: 'low',
    dueDate: '2026-12-01',
    assignedUserId: 'user-4',
  },
  {
    title:
      'Investigate intermittent WebSocket reconnection backoff regression on mobile Safari Wi-Fi handoff',
    description:
      'Users report stale presence indicators after backgrounding the tab for 45 seconds. Inspect jitter math and reconcile pending updates.',
    status: 'in_progress',
    priority: 'high',
    dueDate: '2026-11-30',
    assignedUserId: 'user-5',
  },
  {
    title: 'Implement keyboard shortcut cheatsheet modal',
    description:
      'Bind ? shortcut for quick navigation reference without capturing text input focus.',
    status: 'todo',
    priority: 'low',
    dueDate: '2026-12-18',
    assignedUserId: 'user-6',
  },
  {
    title: 'Benchmark GIN trigram index for task search queries',
    description:
      'Compare sequential scan vs trigram index timings across 250k synthetic task rows.',
    status: 'done',
    priority: 'medium',
    dueDate: '2026-12-06',
    assignedUserId: 'user-1',
  },
  {
    title: 'Automate weekly CSV export for operations team',
    description:
      'Include task status, assignee, priority, and completion timestamps in UTC ISO format.',
    status: 'in_progress',
    priority: 'medium',
    dueDate: '2026-12-14',
    assignedUserId: 'user-2',
  },
  {
    title: 'Update frontend onboarding checklist for new hires',
    description:
      'Document local MSW setup, semantic design tokens, and Playwright smoke-test commands.',
    status: 'todo',
    priority: 'low',
    dueDate: '2026-12-22',
    assignedUserId: 'user-3',
  },
  {
    title: 'Configure OAuth PKCE callback validation in staging',
    description:
      'Reject mismatched state parameters and enforce strict redirect URI allowlists.',
    status: 'in_progress',
    priority: 'high',
    dueDate: '2026-12-04',
    assignedUserId: 'user-4',
  },
  {
    title: 'Compress SVG brand assets for workspace switcher',
    description:
      'Run SVGO pass and verify crisp rendering on 1x and 2x displays in light and dark mode.',
    status: 'done',
    priority: 'low',
    dueDate: '2026-11-29',
    assignedUserId: 'user-5',
  },
  {
    title: 'Add bulk archive confirmation dialog',
    description:
      'Display count of selected tasks and provide undo toast feedback after archiving.',
    status: 'todo',
    priority: 'medium',
    dueDate: '2026-12-16',
    assignedUserId: 'user-6',
  },
  {
    title: 'Fix timezone offset drift in recurring reminder scheduler',
    description:
      'Normalize cron triggers against user IANA timezone rules across DST transitions.',
    status: 'in_progress',
    priority: 'high',
    dueDate: '2026-12-02',
    assignedUserId: 'user-1',
  },
  {
    title: 'Write integration tests for CSV import validation',
    description:
      'Cover malformed UTF-8 headers, duplicate rows, and missing required status values.',
    status: 'todo',
    priority: 'medium',
    dueDate: '2026-12-19',
    assignedUserId: 'user-2',
  },
  {
    title: 'Clean up deprecated v1 notification webhook payload fields',
    description:
      'Remove legacy actor_email property after confirming zero active subscribers in telemetry.',
    status: 'done',
    priority: 'low',
    dueDate: '2026-12-04',
    assignedUserId: 'user-3',
  },
  {
    title: 'Implement optimistic drag-and-drop reorder persistence',
    description:
      'Use fractional indexing for column positions and roll back cleanly on 5xx responses.',
    status: 'todo',
    priority: 'high',
    dueDate: '2026-12-12',
    assignedUserId: 'user-4',
  },
  {
    title: 'Tune Redis cache TTL for workspace permission lookups',
    description:
      'Reduce p99 auth middleware latency while keeping role revocation propagation under 5s.',
    status: 'in_progress',
    priority: 'medium',
    dueDate: '2026-12-10',
    assignedUserId: 'user-5',
  },
  {
    title: 'Add screen-reader announcements for filter count updates',
    description:
      'Use a polite aria-live region so assistive tech announces updated task totals.',
    status: 'todo',
    priority: 'medium',
    dueDate: '2026-12-15',
    assignedUserId: 'user-6',
  },
  {
    title: 'Verify PostgreSQL connection pool limits under load test',
    description:
      'Simulate 500 concurrent dashboard sessions and measure PgBouncer saturation.',
    status: 'done',
    priority: 'high',
    dueDate: '2026-12-03',
    assignedUserId: 'user-1',
  },
  {
    title: 'Design compact activity timeline for task detail modal',
    description:
      'Show status changes, assignee updates, and due date edits in chronological order.',
    status: 'todo',
    priority: 'low',
    dueDate: '2026-12-23',
    assignedUserId: 'user-2',
  },
  {
    title: 'Migrate attachment presigned URLs to dual-stack S3 endpoints',
    description:
      'Support IPv6 uploads and verify CORS preflight headers across Safari and Firefox.',
    status: 'in_progress',
    priority: 'medium',
    dueDate: '2026-12-13',
    assignedUserId: 'user-3',
  },
  {
    title: 'Resolve focus trap glitch when closing nested dropdown inside dialog',
    description:
      'Ensure Escape closes the active menu first without dismissing the underlying modal.',
    status: 'todo',
    priority: 'high',
    dueDate: '2026-12-06',
    assignedUserId: 'user-4',
  },
  {
    title: 'Archive Q3 compliance evidence snapshots',
    description:
      'Export signed audit logs and attach checksum manifest to the security vault.',
    status: 'done',
    priority: 'low',
    dueDate: '2026-11-28',
    assignedUserId: 'user-5',
  },
  {
    title: 'Add retry backoff telemetry to background email worker',
    description:
      'Emit structured Prometheus counters for transient SMTP 421 throttling errors.',
    status: 'in_progress',
    priority: 'medium',
    dueDate: '2026-12-17',
    assignedUserId: 'user-6',
  },
  {
    title: 'Standardize error code mapping across task REST endpoints',
    description:
      'Return consistent RFC 9457 problem+json responses for validation and conflict errors.',
    status: 'todo',
    priority: 'high',
    dueDate: '2026-12-09',
    assignedUserId: 'user-1',
  },
  {
    title: 'Review mobile touch target sizes on pagination controls',
    description:
      'Confirm prev/next and page buttons meet minimum 36px tap area without wrapping at 320px.',
    status: 'done',
    priority: 'medium',
    dueDate: '2026-12-05',
    assignedUserId: 'user-2',
  },
  {
    title: 'Build dark mode contrast regression checklist',
    description:
      'Verify WCAG AA contrast ratios for destructive alerts, badges, and muted helper copy.',
    status: 'todo',
    priority: 'low',
    dueDate: '2026-12-24',
    assignedUserId: 'user-3',
  },
  {
    title: 'Optimize Vite chunk splitting for icon and motion bundles',
    description:
      'Inspect bundle analyzer output and separate route-level devtools from production chunks.',
    status: 'in_progress',
    priority: 'low',
    dueDate: '2026-12-20',
    assignedUserId: 'user-4',
  },
  {
    title: 'Draft SLA escalation policy for critical production incidents',
    description:
      'Define on-call handoff windows, 15-minute acknowledgement targets, and status page cadence.',
    status: 'todo',
    priority: 'high',
    dueDate: '2026-12-08',
    assignedUserId: 'user-5',
  },
  {
    title:
      'Fix horizontal scroll leak when rendering long unbroken URLs inside task detail dialogs',
    description:
      'Apply break-words and min-w-0 constraints inside detail dialogs and cards so narrow viewports never clip.',
    status: 'done',
    priority: 'medium',
    dueDate: '2026-12-06',
    assignedUserId: 'user-6',
  },
  {
    title: 'Add avatar fallback test coverage for multi-word surnames',
    description:
      'Ensure initials extractor handles hyphenated and three-part names predictably.',
    status: 'todo',
    priority: 'low',
    dueDate: '2026-12-26',
    assignedUserId: 'user-1',
  },
  {
    title: 'Prepare release notes for Task Dashboard v1.0 UI milestone',
    description:
      'Summarize table/grid view switcher, theme support, accessible dialogs, and responsive states.',
    status: 'in_progress',
    priority: 'medium',
    dueDate: '2026-12-21',
    assignedUserId: 'user-2',
  },
  {
    title: 'Throttle client-side search requests with AbortController cleanup',
    description:
      'Ensure stale in-flight fetches cancel cleanly when filter parameters change rapidly.',
    status: 'todo',
    priority: 'high',
    dueDate: '2026-12-10',
    assignedUserId: 'user-3',
  },
  {
    title: 'Validate Zod filter schema fallback behavior on malformed URLs',
    description:
      'Verify invalid page, sortBy, and status query strings safely fall back to defaults.',
    status: 'done',
    priority: 'medium',
    dueDate: '2026-12-01',
    assignedUserId: 'user-4',
  },
  {
    title: 'Set up Playwright visual snapshots for light and dark themes',
    description:
      'Capture desktop 1440px and mobile 320px screenshots across all dashboard states.',
    status: 'todo',
    priority: 'medium',
    dueDate: '2026-12-25',
    assignedUserId: 'user-5',
  },
  {
    title: 'Harden CSRF protection headers on session refresh endpoint',
    description:
      'Verify SameSite cookie attributes and origin checks across staging proxy domains.',
    status: 'in_progress',
    priority: 'high',
    dueDate: '2026-12-05',
    assignedUserId: 'user-6',
  },
  {
    title: 'Index workspace audit events by actor and resource timestamp',
    description:
      'Speed up compliance export queries covering the trailing 90-day retention window.',
    status: 'done',
    priority: 'low',
    dueDate: '2026-11-27',
    assignedUserId: 'user-1',
  },
  {
    title: 'Support keyboard navigation across table row action menus',
    description:
      'Check Enter, Space, and Arrow keys in Base UI dropdown menus for accessibility parity.',
    status: 'todo',
    priority: 'medium',
    dueDate: '2026-12-18',
    assignedUserId: 'user-2',
  },
  {
    title: 'Add health-check probe for MSW service worker registration',
    description:
      'Log clear diagnostics if browser worker registration is blocked or outdated.',
    status: 'done',
    priority: 'low',
    dueDate: '2026-12-02',
    assignedUserId: 'user-3',
  },
  {
    title: 'Coordinate end-of-year database maintenance window notice',
    description:
      'Send read-only maintenance banner schedule to enterprise workspace admins.',
    status: 'todo',
    priority: 'high',
    dueDate: '2026-12-28',
    assignedUserId: 'user-4',
  },
]

function createSeedTasks(): Task[] {
  const baseTimestamp = Date.parse('2026-11-15T08:00:00.000Z')

  return SEED_TEMPLATES.map((template, index) => {
    const createdAt = new Date(
      baseTimestamp + index * 6 * 60 * 60 * 1000,
    ).toISOString()
    const updatedAt = new Date(
      baseTimestamp + (index * 6 + 2) * 60 * 60 * 1000,
    ).toISOString()

    return {
      id: `task-${index + 1}`,
      title: template.title,
      description: template.description,
      status: taskStatusSchema.parse(template.status),
      priority: taskPrioritySchema.parse(template.priority),
      dueDate: template.dueDate,
      assignedUserId: template.assignedUserId,
      createdAt,
      updatedAt,
    }
  })
}

const persistedDbSchema = z.object({
  tasks: z.array(taskSchema),
  users: z.array(userSchema),
  nextId: z.number().int().min(1),
})

type DbState = z.infer<typeof persistedDbSchema>

function createInitialState(): DbState {
  const tasks = createSeedTasks()
  return {
    tasks,
    users: [...SEED_USERS],
    nextId: tasks.length + 1,
  }
}

function hydrateState(): DbState {
  try {
    const raw = window.localStorage.getItem(DB_STORAGE_KEY)
    if (!raw) return createInitialState()
    const parsed = persistedDbSchema.safeParse(JSON.parse(raw))
    if (parsed.success && parsed.data.users.length > 0) {
      return parsed.data
    }
  } catch {
    // Ignore invalid/unavailable storage and fall back to deterministic seed.
  }
  return createInitialState()
}

function persistState(state: DbState): void {
  try {
    window.localStorage.setItem(DB_STORAGE_KEY, JSON.stringify(state))
  } catch {
    // Ignore storage write errors (e.g., quota exceeded or restricted mode).
  }
}

const dbState: DbState = hydrateState()

export const mockDb = {
  getUsers(): User[] {
    return [...dbState.users]
  },

  getTasks(): Task[] {
    return [...dbState.tasks]
  },

  getTaskById(id: string): Task | undefined {
    return dbState.tasks.find((task) => task.id === id)
  },

  hasDuplicateTitle(title: string, excludeId?: string): boolean {
    const normalized = title.trim().toLowerCase()
    return dbState.tasks.some(
      (task) =>
        task.id !== excludeId && task.title.trim().toLowerCase() === normalized,
    )
  },

  createTask(values: TaskFormValues): Task {
    const now = new Date().toISOString()
    const newTask: Task = {
      id: `task-${dbState.nextId}`,
      title: values.title,
      description: values.description,
      status: values.status,
      priority: values.priority,
      dueDate: values.dueDate,
      assignedUserId: values.assignedUserId,
      createdAt: now,
      updatedAt: now,
    }
    dbState.nextId += 1
    dbState.tasks.unshift(newTask)
    persistState(dbState)
    return newTask
  },

  updateTask(id: string, values: TaskFormValues): Task | undefined {
    const index = dbState.tasks.findIndex((task) => task.id === id)
    if (index === -1) return undefined

    const existing = dbState.tasks[index]
    const updated: Task = {
      ...existing,
      title: values.title,
      description: values.description,
      status: values.status,
      priority: values.priority,
      dueDate: values.dueDate,
      assignedUserId: values.assignedUserId,
      updatedAt: new Date().toISOString(),
    }
    dbState.tasks[index] = updated
    persistState(dbState)
    return updated
  },

  deleteTask(id: string): boolean {
    const index = dbState.tasks.findIndex((task) => task.id === id)
    if (index === -1) return false

    dbState.tasks.splice(index, 1)
    persistState(dbState)
    return true
  },
}
