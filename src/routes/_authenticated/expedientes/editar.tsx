import { z } from 'zod'
import { createFileRoute } from '@tanstack/react-router'
import Editar from '@/features/expedientes/editar'

const searchSchema = z.object({
  id: z.string().uuid(),
})

export const Route = createFileRoute('/_authenticated/expedientes/editar')({
  component: Editar,
  validateSearch: (search) => searchSchema.parse(search),
})
