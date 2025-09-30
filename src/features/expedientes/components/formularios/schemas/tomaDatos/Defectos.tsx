import { z } from 'zod'

export const defectosSchema = z.object({
  id: z.number(),
  defectosDetalleId: z.number(),
  defecto: z.string(),
  comentario: z.string().nullable(),
  tomasDatosId: z.number(),
  comprobacionesDetalleId: z.number().nullable(),
})

export type Defectos = z.infer<typeof defectosSchema>
