import type { Task } from './types'

export const ASSIGNABLE_USERS = [
  'Aarav Sharma',
  'Maya Patel',
  'Liam Chen',
  'Sofia Rossi',
  'Noah Kim',
] as const

export const SAMPLE_TASKS: Task[] = [
  {
    id: 'task-1',
    title: 'Audit API rate-limiting headers across public endpoints',
    description:
      'Verify X-RateLimit-* headers and retry-after intervals across gateway routes before the v2 partner launch.',
    status: 'in_progress',
    priority: 'high',
    dueDate: '2026-12-03',
    assignedUser: 'Aarav Sharma',
    createdAt: '2026-11-22T09:15:00Z',
  },
  {
    id: 'task-2',
    title: 'Design empty and error states for billing portal',
    description:
      'Create accessible fallback views for failed invoice fetches and accounts with no active subscriptions.',
    status: 'todo',
    priority: 'medium',
    dueDate: '2026-12-11',
    assignedUser: 'Maya Patel',
    createdAt: '2026-11-26T14:30:00Z',
  },
  {
    id: 'task-3',
    title: 'Migrate legacy webhook signing secrets to rotated keys',
    description:
      'Generate dual-valid HMAC keys and notify integration partners 72 hours ahead of cutover.',
    status: 'todo',
    priority: 'high',
    dueDate: '2026-12-05',
    assignedUser: 'Liam Chen',
    createdAt: '2026-11-28T11:00:00Z',
  },
  {
    id: 'task-4',
    title: 'Publish Q4 sprint retrospective notes to team wiki',
    description:
      'Summarize velocity trends, incident follow-ups, and Q1 engineering tooling priorities.',
    status: 'done',
    priority: 'low',
    dueDate: '2026-12-01',
    assignedUser: 'Sofia Rossi',
    createdAt: '2026-11-20T16:45:00Z',
  },
  {
    id: 'task-5',
    title:
      'Investigate intermittent WebSocket reconnection backoff regression on mobile Safari when switching between cellular and corporate Wi-Fi networks',
    description:
      'Users on iOS 19 report stale presence indicators after backgrounding the dashboard tab for more than 45 seconds. Reproduce with network throttling enabled, inspect exponential jitter calculations in the transport layer, and ensure pending optimistic updates reconcile cleanly once connectivity resumes.',
    status: 'in_progress',
    priority: 'high',
    dueDate: '2026-11-30',
    assignedUser: 'Noah Kim',
    createdAt: '2026-11-24T08:20:00Z',
  },
  {
    id: 'task-6',
    title: 'Add keyboard shortcut cheatsheet modal',
    description:
      'Support ? shortcut to open quick navigation reference without interfering with text inputs.',
    status: 'todo',
    priority: 'low',
    dueDate: '2026-12-18',
    assignedUser: 'Maya Patel',
    createdAt: '2026-12-01T10:10:00Z',
  },
  {
    id: 'task-7',
    title: 'Review PostgreSQL composite index for task search queries',
    description:
      'Compare sequential scan vs GIN trigram index timings on 250k synthetic task records.',
    status: 'done',
    priority: 'medium',
    dueDate: '2026-12-06',
    assignedUser: 'Liam Chen',
    createdAt: '2026-11-29T13:05:00Z',
  },
  {
    id: 'task-8',
    title: 'Configure automated weekly CSV export for ops team',
    description:
      'Include task status, assignee, priority, and completion timestamps in UTC ISO format.',
    status: 'in_progress',
    priority: 'medium',
    dueDate: '2026-12-14',
    assignedUser: 'Sofia Rossi',
    createdAt: '2026-12-02T15:40:00Z',
  },
  {
    id: 'task-9',
    title: 'Update onboarding checklist for new frontend engineers',
    description:
      'Document local MSW setup, Tailwind v4 semantic tokens, and Playwright smoke-test commands.',
    status: 'todo',
    priority: 'low',
    dueDate: '2026-12-22',
    assignedUser: 'Aarav Sharma',
    createdAt: '2026-12-04T09:50:00Z',
  },
]
