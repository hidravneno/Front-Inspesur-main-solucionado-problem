import { z } from 'zod'

export const sesionesTrabajoManualesSchema = z
  .object({
    id: z.number().int(),
    fechaInicio: z.number().optional().nullable(),
    fechaFinal: z.number().optional().nullable(),
    direccionInicio: z.string().optional().nullable(),
    direccionFinal: z.string().optional().nullable(),
    duracion: z.number().int().positive().optional().nullable(),
  })
  .omit({ id: true })

export const sesionesTrabajoManualesDefaultsValues = {
  fechaInicio: null,
  fechaFinal: null,
  direccionInicio: null,
  direccionFinal: null,
  duracion: null,
}
