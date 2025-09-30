import { z } from 'zod'

export const medidasMinimasSchema = z.object({
  id: z.number().optional(),
  fecha: z.string({ message: 'La fecha es obligatoria' }),
  adjuntarAnexo: z.boolean().default(false),
})

export const medidasSchema = z.object({
  id: z.number().optional(),
  nombre: z.string({ message: 'El nombre es obligatorio' }),
})

export const medidasMinimasMedidasSchema = z.object({
  id: z.number().optional(),
  medidasMinimasId: z
    .number()
    .nonnegative('El ID de medidasMinimas es obligatorio'),
  medidaId: z.number().nonnegative('El ID de medida es obligatorio'),
})

export type MedidasMinimas = z.infer<typeof medidasMinimasSchema>
export type PostMedidasMinimas = z.infer<typeof medidasMinimasPostSchema>

export const medidasMinimasPostSchema = medidasMinimasSchema
  .omit({
    id: true,
  })
  .extend({
    medidas: z.array(z.number().int()),
  })

export const medidasMinidasDefaultValues = {
  id: 0,
  fecha: '',
  adjuntarAnexo: false,
  medidas: [],
}
