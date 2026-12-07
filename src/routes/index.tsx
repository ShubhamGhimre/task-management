import { createFileRoute } from '@tanstack/react-router'
import { DashboardPage } from '@/features/tasks/components/dashboard-page'

export const Route = createFileRoute('/')({
  component: DashboardPage,
})
