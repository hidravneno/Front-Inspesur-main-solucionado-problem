import { z } from 'zod'

export const documentosAdjuntosSchema = z.object({
  id: z.number().int(),
  nombre: z.string(),
  url: z.string(),
  tipo: z.string(),
  expedienteId: z.string(),
  createdAt: z.string(),
})

export const documentosAdjuntosPostSchema = z.array(
  documentosAdjuntosSchema.omit({
    id: true,
    expedienteId: true,
    createdAt: true,
  })
)

export type DocumentosAdjuntos = z.infer<typeof documentosAdjuntosSchema>
export type DocumentosAdjuntosPost = z.infer<
  typeof documentosAdjuntosPostSchema
>

export const documentosAdjuntosDefaultValues: DocumentosAdjuntosPost = [
  {
    nombre: '',
    url: '',
    tipo: '',
  },
]
