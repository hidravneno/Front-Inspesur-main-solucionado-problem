import { z } from 'zod'

export const resultadoInspeccionValidations = z
  .object({
    id: z.number().int(),
    resultadoInspeccion: z.string(),
    favorableDetalle: z.string().nullable(),
    desfavorableDetalle: z.string().nullable(),
    comentariosIncidencias: z.string(),
    horarioInspeccion: z.string(),
    nombreInspector: z.string(),
    fechaHoraInicio: z.number().optional(),
    fechaHoraFin: z.number().optional(),
    latitud: z.number().optional(),
    longitud: z.number().optional(),
  })
  .omit({
    id: true,
  })

export const resultadoInspeccionDefaultsValues = {
  resultadoInspeccion: '',
  favorableDetalle: null,
  desfavorableDetalle: null,
  comentariosIncidencias: '',
  horarioInspeccion: '',
  nombreInspector: '',
  fechaHoraInicio: 0,
  fechaHoraFin: 0,
  latitud: 0,
  longitud: 0,
}

