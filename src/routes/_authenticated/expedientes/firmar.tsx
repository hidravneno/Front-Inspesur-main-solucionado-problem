import { z } from 'zod'
import { createFileRoute } from '@tanstack/react-router'
import Firmar from '@/features/expedientes/firmar'

const searchSchema = z.object({
  id: z.string().uuid(),
})

export const Route = createFileRoute('/_authenticated/expedientes/firmar')({
  component: Firmar,
  validateSearch: (search) => searchSchema.parse(search),
})
