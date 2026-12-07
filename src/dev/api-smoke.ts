// TODO: Remove temporary API smoke-test script once UI integration is complete.
import { ApiError } from '@/features/tasks/api/http'
import {
  createTask,
  deleteTask,
  getTask,
  getTasks,
  updateTask,
} from '@/features/tasks/api/tasks.api'
import { getUsers } from '@/features/tasks/api/users.api'

async function captureError(fn: () => Promise<unknown>): Promise<unknown> {
  try {
    return await fn()
  } catch (error) {
    if (error instanceof ApiError) {
      return {
        status: error.status,
        message: error.message,
        fieldErrors: error.fieldErrors,
      }
    }
    return error
  }
}

export async function runApiSmokeTests(): Promise<void> {
  if (!import.meta.env.DEV) return

  console.group('[api-smoke] Running MSW + API client verification')
  try {
    const users = await getUsers()
    console.log('1. GET /api/users:', users)

    const filteredList = await getTasks({
      status: 'in_progress',
      priority: 'high',
      sortBy: 'dueDate',
      order: 'asc',
      page: 1,
      pageSize: 5,
    })
    console.log('2. GET /api/tasks (filtered):', filteredList)

    const uniqueTitle = `Smoke verification task ${Date.now()}`
    const created = await createTask({
      title: uniqueTitle,
      description: 'Created by temporary dev API smoke test',
      status: 'todo',
      priority: 'medium',
      dueDate: '2026-12-20',
      assignedUserId: users[0]?.id ?? 'user-1',
    })
    console.log('3. POST /api/tasks (created):', created)

    const validationFailure = await captureError(() =>
      createTask({
        title: 'ab',
        description: '',
        status: 'todo',
        priority: 'low',
        dueDate: '',
        assignedUserId: '',
      }),
    )
    console.log('4. POST /api/tasks (422 validation failure):', validationFailure)

    const duplicateFailure = await captureError(() =>
      createTask({
        title: uniqueTitle.toLowerCase(),
        description: 'Duplicate check',
        status: 'todo',
        priority: 'low',
        dueDate: '2026-12-20',
        assignedUserId: 'user-1',
      }),
    )
    console.log('5. POST /api/tasks (422 duplicate title):', duplicateFailure)

    const failKeywordError = await captureError(() =>
      createTask({
        title: 'Task expected to fail on server',
        description: 'Triggers 500 error rule',
        status: 'todo',
        priority: 'high',
        dueDate: '2026-12-20',
        assignedUserId: 'user-1',
      }),
    )
    console.log('6. POST /api/tasks (500 "fail" title trigger):', failKeywordError)

    const updated = await updateTask(created.id, {
      title: `${uniqueTitle} (updated)`,
      description: 'Updated during smoke test',
      status: 'in_progress',
      priority: 'high',
      dueDate: '2026-12-21',
      assignedUserId: users[1]?.id ?? 'user-2',
    })
    console.log('7. PATCH /api/tasks/:id (updated):', updated)

    await deleteTask(created.id)
    console.log('8. DELETE /api/tasks/:id: deleted', created.id)

    const missingResult = await captureError(() => getTask(created.id))
    console.log('9. GET /api/tasks/:id (404 after delete):', missingResult)

    const simulatedError = await captureError(() =>
      getTasks({ simulateError: true }),
    )
    console.log('10. GET /api/tasks?simulateError=1 (500):', simulatedError)
  } finally {
    console.groupEnd()
  }
}

if (import.meta.env.DEV) {
  void runApiSmokeTests()
}
