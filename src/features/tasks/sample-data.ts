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
    id: 'TSK-101',
    title: 'Audit API rate-limit headers on public gateway routes',
    description:
      'Verify X-RateLimit-* headers and retry-after intervals before the v2 partner launch.',
    status: 'in_progress',
    priority: 'high',
    dueDate: '2026-12-03',
    assignedUser: 'Aarav Sharma',
    createdAt: '2026-11-22T09:15:00Z',
  },
  {
    id: 'TSK-102',
    title: 'Add empty and retry fallbacks for billing portal',
    description:
      'Handle failed invoice fetches and accounts without an active workspace subscription.',
    status: 'todo',
    priority: 'medium',
    dueDate: '2026-12-11',
    assignedUser: 'Maya Patel',
    createdAt: '2026-11-26T14:30:00Z',
  },
  {
    id: 'TSK-103',
    title: 'Rotate webhook HMAC signing secrets across EU cluster',
    description:
      'Provision dual-valid keys and notify integration partners 72 hours ahead of cutover.',
    status: 'todo',
    priority: 'high',
    dueDate: '2026-12-05',
    assignedUser: 'Liam Chen',
    createdAt: '2026-11-28T11:00:00Z',
  },
  {
    id: 'TSK-104',
    title: 'Publish Q4 sprint retrospective notes',
    description:
      'Document velocity trends, incident follow-ups, and Q1 developer tooling priorities.',
    status: 'done',
    priority: 'low',
    dueDate: '2026-12-01',
    assignedUser: 'Sofia Rossi',
    createdAt: '2026-11-20T16:45:00Z',
  },
  {
    id: 'TSK-105',
    title:
      'Investigate intermittent WebSocket reconnection backoff regression on mobile Safari when switching between cellular and corporate Wi-Fi networks',
    description:
      'Users on iOS 19 report stale presence indicators after backgrounding the tab for more than 45 seconds. Reproduce with throttling enabled, inspect exponential jitter math, and reconcile pending optimistic updates on reconnect.',
    status: 'in_progress',
    priority: 'high',
    dueDate: '2026-11-30',
    assignedUser: 'Noah Kim',
    createdAt: '2026-11-24T08:20:00Z',
  },
  {
    id: 'TSK-106',
    title: 'Implement keyboard shortcut cheatsheet modal',
    description:
      'Bind ? shortcut for quick navigation reference without capturing input focus.',
    status: 'todo',
    priority: 'low',
    dueDate: '2026-12-18',
    assignedUser: 'Maya Patel',
    createdAt: '2026-12-01T10:10:00Z',
  },
  {
    id: 'TSK-107',
    title: 'Benchmark GIN trigram index for task search queries',
    description:
      'Compare sequential scan vs trigram index timings across 250k synthetic task rows.',
    status: 'done',
    priority: 'medium',
    dueDate: '2026-12-06',
    assignedUser: 'Liam Chen',
    createdAt: '2026-11-29T13:05:00Z',
  },
  {
    id: 'TSK-108',
    title: 'Automate weekly CSV export for operations',
    description:
      'Include task status, assignee, priority, and completion timestamps in UTC ISO format.',
    status: 'in_progress',
    priority: 'medium',
    dueDate: '2026-12-14',
    assignedUser: 'Sofia Rossi',
    createdAt: '2026-12-02T15:40:00Z',
  },
  {
    id: 'TSK-109',
    title: 'Update frontend onboarding checklist',
    description:
      'Document local MSW setup, semantic design tokens, and Playwright smoke-test commands.',
    status: 'todo',
    priority: 'low',
    dueDate: '2026-12-22',
    assignedUser: 'Aarav Sharma',
    createdAt: '2026-12-04T09:50:00Z',
  },
]
