import { http, HttpResponse } from 'msw'
import { SAMPLE_TASKS } from '@/features/tasks/sample-data'

export const handlers = [
  http.get('/api/tasks', () => HttpResponse.json(SAMPLE_TASKS.slice(0, 3))),
]
