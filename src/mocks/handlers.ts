import { delay, http, HttpResponse } from 'msw'
import { isBefore, parseISO, startOfDay } from 'date-fns'
import type { z } from 'zod'
import {
  taskFiltersSchema,
  taskFormSchema,
  type PaginatedTasks,
  type TaskFormValues,
} from '@/features/tasks/schemas'
import { mockDb } from './db'

function randomLatencyMs(min = 300, max = 700): number {
  return Math.floor(Math.random() * (max - min + 1)) + min
}

function extractFieldErrors(error: z.ZodError): Record<string, string> {
  const fieldErrors: Record<string, string> = {}
  for (const issue of error.issues) {
    const key = issue.path[0]
    if (typeof key === 'string' && !fieldErrors[key]) {
      fieldErrors[key] = issue.message
    }
  }
  return fieldErrors
}

async function readJsonBody(request: Request): Promise<unknown> {
  try {
    return await request.json()
  } catch {
    return {}
  }
}

async function validateTaskPayload(
  request: Request,
  excludeId?: string,
): Promise<
  | { ok: true; data: TaskFormValues }
  | { ok: false; response: Response }
> {
  const body = await readJsonBody(request)
  const parsed = taskFormSchema.safeParse(body)
  if (!parsed.success) {
    return {
      ok: false,
      response: HttpResponse.json(
        {
          message: 'Validation failed',
          errors: extractFieldErrors(parsed.error),
        },
        { status: 422 },
      ),
    }
  }

  if (/\bfail\b/i.test(parsed.data.title)) {
    return {
      ok: false,
      response: HttpResponse.json(
        { message: 'Something went wrong on the server' },
        { status: 500 },
      ),
    }
  }

  if (mockDb.hasDuplicateTitle(parsed.data.title, excludeId)) {
    return {
      ok: false,
      response: HttpResponse.json(
        {
          message: 'Validation failed',
          errors: { title: 'A task with this title already exists' },
        },
        { status: 422 },
      ),
    }
  }

  return { ok: true, data: parsed.data }
}

export const handlers = [
  http.get('/api/tasks/stats', async () => {
    await delay(randomLatencyMs())
    const tasks = mockDb.getTasks()
    const today = startOfDay(new Date())

    return HttpResponse.json({
      total: tasks.length,
      inProgress: tasks.filter((task) => task.status === 'in_progress').length,
      overdue: tasks.filter(
        (task) =>
          task.status !== 'done' &&
          isBefore(startOfDay(parseISO(task.dueDate)), today),
      ).length,
      done: tasks.filter((task) => task.status === 'done').length,
    })
  }),

  http.get('/api/tasks', async ({ request }) => {
    await delay(randomLatencyMs())

    const url = new URL(request.url)
    if (url.searchParams.get('simulateError') === '1') {
      return HttpResponse.json(
        { message: 'Something went wrong on the server' },
        { status: 500 },
      )
    }

    const filters = taskFiltersSchema.parse({
      search: url.searchParams.get('search') ?? undefined,
      status: url.searchParams.get('status') ?? undefined,
      priority: url.searchParams.get('priority') ?? undefined,
      sortBy: url.searchParams.get('sortBy') ?? undefined,
      order: url.searchParams.get('order') ?? undefined,
      page: url.searchParams.get('page') ?? undefined,
      pageSize: url.searchParams.get('pageSize') ?? undefined,
    })

    const searchLower = filters.search.toLowerCase()

    const filtered = mockDb.getTasks().filter((task) => {
      if (searchLower && !task.title.toLowerCase().includes(searchLower)) {
        return false
      }
      if (filters.status !== 'all' && task.status !== filters.status) {
        return false
      }
      if (filters.priority !== 'all' && task.priority !== filters.priority) {
        return false
      }
      return true
    })

    const direction = filters.order === 'asc' ? 1 : -1
    const sorted = [...filtered].sort((a, b) => {
      const aTime = Date.parse(a[filters.sortBy])
      const bTime = Date.parse(b[filters.sortBy])
      if (aTime !== bTime) {
        return (aTime - bTime) * direction
      }
      return a.id.localeCompare(b.id)
    })

    const total = sorted.length
    const totalPages = Math.ceil(total / filters.pageSize)
    const offset = (filters.page - 1) * filters.pageSize
    const data = sorted.slice(offset, offset + filters.pageSize)

    const payload: PaginatedTasks = {
      data,
      total,
      page: filters.page,
      pageSize: filters.pageSize,
      totalPages,
    }

    return HttpResponse.json(payload)
  }),

  http.get('/api/tasks/:id', async ({ params }) => {
    await delay(randomLatencyMs())

    const id = String(params.id)
    const task = mockDb.getTaskById(id)
    if (!task) {
      return HttpResponse.json({ message: 'Task not found' }, { status: 404 })
    }

    return HttpResponse.json(task)
  }),

  http.post('/api/tasks', async ({ request }) => {
    await delay(randomLatencyMs())

    const result = await validateTaskPayload(request)
    if (!result.ok) return result.response

    const created = mockDb.createTask(result.data)
    return HttpResponse.json(created, { status: 201 })
  }),

  http.patch('/api/tasks/:id', async ({ params, request }) => {
    await delay(randomLatencyMs())

    const id = String(params.id)
    if (!mockDb.getTaskById(id)) {
      return HttpResponse.json({ message: 'Task not found' }, { status: 404 })
    }

    const result = await validateTaskPayload(request, id)
    if (!result.ok) return result.response

    const updated = mockDb.updateTask(id, result.data)
    if (!updated) {
      return HttpResponse.json({ message: 'Task not found' }, { status: 404 })
    }

    return HttpResponse.json(updated)
  }),

  http.delete('/api/tasks/:id', async ({ params }) => {
    await delay(randomLatencyMs())

    const id = String(params.id)
    const deleted = mockDb.deleteTask(id)
    if (!deleted) {
      return HttpResponse.json({ message: 'Task not found' }, { status: 404 })
    }

    return new HttpResponse(null, { status: 204 })
  }),

  http.get('/api/users', async () => {
    await delay(randomLatencyMs())
    return HttpResponse.json(mockDb.getUsers())
  }),
]
