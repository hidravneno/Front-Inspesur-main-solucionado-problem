import { z } from 'zod'
import {
  estadoFechasExpedienteDefaultsValues,
  estadoFechasExpedienteSchema,
} from '@/features/expedientes/components/formularios/schemas/datosExpediente/EstadoFechasExpediente'
import {
  sesionesTrabajoManualesDefaultsValues,
  sesionesTrabajoManualesSchema,
} from '@/features/expedientes/components/formularios/schemas/datosExpediente/SesionesTrabajoManuales'

export const datosExpedienteSchema = z
  .object({
    id: z.number().int(),
    observaciones: z.string().optional().nullable(),
    createdAt: z.string(),
    estadoFechasExpediente: estadoFechasExpedienteSchema,
    sesionesTrabajoManuales: sesionesTrabajoManualesSchema,
  })
  .omit({
    createdAt: true,
  })

export type DatosExpediente = z.infer<typeof datosExpedienteSchema>

export const datosExpedienteDefaultValues = {
  id: 0,
  observaciones: null,
  estadoFechasExpediente: estadoFechasExpedienteDefaultsValues,
  sesionesTrabajoManuales: sesionesTrabajoManualesDefaultsValues,
}
