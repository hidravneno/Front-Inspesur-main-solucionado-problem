import { z } from 'zod'
import { createFileRoute } from '@tanstack/react-router'
import Vista from '@/features/expedientes/vista'

const searchSchema = z.object({
  id: z.string().uuid(),
})

export const Route = createFileRoute('/_authenticated/expedientes/vista')({
  component: Vista,
  validateSearch: (search) => searchSchema.parse(search),
})
