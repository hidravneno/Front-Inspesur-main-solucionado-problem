import { z } from 'zod'
import { defectosSchema } from '@/features/expedientes/components/formularios/schemas/tomaDatos/Defectos'

export const tomaDatosSchema = z.object({
  id: z.number(),
  notasId: z.number(),
  createdAt: z.string(),
  notas: z.object({
    id: z.number(),
    texto: z.string(),
  }),
  documentos: z.array(
    z.object({
      id: z.number(),
      archivo: z.string(),
      tipo: z.string(),
      nombre: z.string(),
      tomasDatosId: z.number(),
    })
  ),
  comprobaciones: z.array(
    z.object({
      id: z.number(),
      nombre: z.string(),
      codigo: z.string(),
      comprobacionesDetalle: z.array(
        z.object({
          id: z.number(),
          comprobacionesDetalleValuesId: z.number().nullable().optional(),
          nombre: z.string(),
          codigo: z.string(),
          estado: z.string().nullable(),
          archivo: z.string().nullable(),
          defectosDetalle: z.array(defectosSchema),
        })
      ),
      children: z
        .array(
          z.lazy(
            (): z.ZodTypeAny => tomaDatosSchema.shape.comprobaciones.element
          )
        )
        .default([]),
    })
  ),
})

export const comprobacionDetalleValuesSchema = z.object({
  id: z.number().nullable().optional(),
  estado: z.string().nullable(),
  archivo: z.string().nullable(),
})

export const comprobacionesPostSchema = z.array(
  z.object({
    comprobacionDetalleValues: comprobacionDetalleValuesSchema.omit({
      id: true,
    }),
    tomasDatosId: z.number(),
    comprobacionesDetalleId: z.number(),
  })
)

export const comprobacionesDetalleValuesPutSchema = z.array(
  z.object({
    comprobacionDetalleValues: comprobacionDetalleValuesSchema,
    tomasDatosId: z.number(),
    comprobacionesDetalleId: z.number(),
  })
)

export type TomaDatos = z.infer<typeof tomaDatosSchema>
export type ComprobacionesPost = z.infer<typeof comprobacionesPostSchema>
export type ComprobacionesDetalleValuesPut = z.infer<
  typeof comprobacionesDetalleValuesPutSchema
>

export const tomaDatosdefaultValues = {
  id: 0,
  notasId: 0,
  createdAt: '',
  notas: {
    id: 0,
    texto: '',
  },
  documentos: [],
  comprobaciones: [],
}
