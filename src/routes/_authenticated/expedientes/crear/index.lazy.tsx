import { createLazyFileRoute } from '@tanstack/react-router'
import Crear from '@/features/expedientes/crear'

export const Route = createLazyFileRoute('/_authenticated/expedientes/crear/')({
  component: Crear,
})
