import { z } from 'zod'
import {
  clienteDefaultValues,
  clienteSchema,
} from '@/features/expedientes/components/formularios/schemas/clientes/Cliente'
import {
  datosExpedienteDefaultValues,
  datosExpedienteSchema,
} from '@/features/expedientes/components/formularios/schemas/datosExpediente/DatosExpediente'
import {
  instalacionDefaultValues,
  instalacionSchema,
} from '@/features/expedientes/components/formularios/schemas/instalacion/Instalacion'
import {
  tomaDatosdefaultValues,
  tomaDatosSchema,
} from '@/features/expedientes/components/formularios/schemas/tomaDatos/TomaDeDatos'
import {
  documentosAdjuntosDefaultValues,
  documentosAdjuntosPostSchema,
} from './documentosAdjuntos'

export const expedienteSchema = z
  .object({
    id: z.string().uuid(),
    clienteId: z.number().int().optional(),
    datosExpedienteId: z.number().int().optional(),
    instalacionId: z.number().int().optional(),
    tomaDatosId: z.number().int().optional(),
    firmado: z.boolean().optional(),
    codigo: z.string().optional(),
    codigoId: z.number().int().optional(),
    codExpOriginal: z.string().optional(),
    tipoAscensor: z.enum(['lenta', 'normal']).optional(),
    version: z.number().int().optional(),
    tiempo: z.number().int().optional(),
    visitas: z.number().int().optional(),
    estado: z.string().optional(),
    nombreCliente: z.string(),
    direccionCliente: z.string(),
    createdAt: z.string(),
    cliente: clienteSchema,
    datosExpediente: datosExpedienteSchema,
    instalacion: instalacionSchema,
    tomaDatos: tomaDatosSchema,
    documentosAdjuntos: documentosAdjuntosPostSchema,
  })
  .omit({
    clienteId: true,
    datosExpedienteId: true,
    instalacionId: true,
    tomaDatosId: true,
  })

export const expedienteCreateSchema = expedienteSchema.omit({
  id: true,
  createdAt: true,
  nombreCliente: true,
  direccionCliente: true,
  cliente: true,
  datosExpediente: true,
  instalacion: true,
  tomaDatos: true,
})

export const expedientesSaveSchema = z.object({
  id: z.string().uuid(),
  tipoAscensor: z.enum(['lenta', 'normal']).optional(),
  tiempo: z.number().int(),
  visitas: z.number().int(),
  version: z.number().int(),
})

export type Expediente = z.infer<typeof expedienteSchema>
export type ExpedienteCreate = z.infer<typeof expedienteCreateSchema>
export type ExpedienteSave = z.infer<typeof expedientesSaveSchema>

export const expedienteDefaultValues: Expediente = {
  id: '',
  createdAt: '',
  firmado: false,
  codigo: '',
  codExpOriginal: '',
  estado: '',
  nombreCliente: '',
  direccionCliente: '',
  cliente: clienteDefaultValues,
  datosExpediente: datosExpedienteDefaultValues,
  instalacion: instalacionDefaultValues,
  tomaDatos: tomaDatosdefaultValues,
  documentosAdjuntos: documentosAdjuntosDefaultValues,
}
