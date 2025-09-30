import { z } from 'zod'
import {
  ascensorValidations,
  ascensorDefaultValues,
} from '@/features/expedientes/components/formularios/schemas/instalacion/Ascensor'
import {
  caracteristicasDefaultValues,
  caracteristicasValidations,
} from '@/features/expedientes/components/formularios/schemas/instalacion/Caracteristicas'
import {
  identificacionEquiposMedidaUtilizadosDefaultValues,
  identificacionEquiposMedidaUtilizadosValidations,
} from '@/features/expedientes/components/formularios/schemas/instalacion/IdentificacionEquiposMedidaUtilizados'
import {
  inspeccionAnteriorDefaultValues,
  inspeccionAnteriorValidations,
} from '@/features/expedientes/components/formularios/schemas/instalacion/InspeccionAnterior'
import {
  resultadoInspeccionDefaultsValues,
  resultadoInspeccionValidations,
} from '@/features/expedientes/components/formularios/schemas/instalacion/ResultadoInspeccion'
import {
  resultadosMedidasRealizadasDefaultsValues,
  resultadosMedidasRealizadasValidations,
} from '@/features/expedientes/components/formularios/schemas/instalacion/ResultadosMedidasRealizadas'
import {
  medidasMinidasDefaultValues,
  medidasMinimasPostSchema,
} from './medidasMinimas'

export const instalacionSchema = z
  .object({
    id: z.number().int(),
    raeInstalacion: z.string().min(1, 'Este campo no puede estar vacio'),
    //.regex(/^RAE-/, 'El código debe comenzar con "RAE-"'),
    fechaInspeccion: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, 'Formato incorrecto, debe ser AAAA-MM-DD'),
    numExpediente: z.string().min(1, 'Este campo no puede estar vacio'),
    // .regex(/^EXP-/, 'El código debe comenzar con "EXP-"'),
    tipoInspeccion: z.enum(['inicial', 'periodica', 'accidente', 'otros']),
    otrosTipoInspeccion: z.string().nullable(),
    createdAt: z.string(),
    ascensor: ascensorValidations,
    caracteristicasTecnicas: caracteristicasValidations,
    inspeccionAnterior: inspeccionAnteriorValidations,
    resultadosMedidasRealizadas: resultadosMedidasRealizadasValidations,
    identificacionEquiposMedidaUtilizados:
      identificacionEquiposMedidaUtilizadosValidations,
    resultadoInspeccion: resultadoInspeccionValidations,
    medidasMinimas: medidasMinimasPostSchema.optional(),
  })
  .omit({
    createdAt: true,
  })

export type Instalacion = z.infer<typeof instalacionSchema>

export const instalacionDefaultValues: z.infer<typeof instalacionSchema> = {
  id: 0,
  raeInstalacion: '',
  fechaInspeccion: '',
  numExpediente: '',
  tipoInspeccion: 'inicial',
  otrosTipoInspeccion: null,
  ascensor: ascensorDefaultValues,
  caracteristicasTecnicas: caracteristicasDefaultValues,
  inspeccionAnterior: inspeccionAnteriorDefaultValues,
  resultadosMedidasRealizadas: resultadosMedidasRealizadasDefaultsValues,
  identificacionEquiposMedidaUtilizados:
    identificacionEquiposMedidaUtilizadosDefaultValues,
  resultadoInspeccion: resultadoInspeccionDefaultsValues,
  medidasMinimas: medidasMinidasDefaultValues,
}
