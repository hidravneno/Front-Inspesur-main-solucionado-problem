import { createLazyFileRoute } from '@tanstack/react-router'
import Tasks from '@/features/tareas'

export const Route = createLazyFileRoute('/_authenticated/tareas/')({
  component: Tasks,
})
