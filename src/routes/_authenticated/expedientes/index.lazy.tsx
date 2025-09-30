import { createLazyFileRoute } from '@tanstack/react-router'
import Expedientes from '@/features/expedientes'

export const Route = createLazyFileRoute('/_authenticated/expedientes/')({
  component: Expedientes,
})
