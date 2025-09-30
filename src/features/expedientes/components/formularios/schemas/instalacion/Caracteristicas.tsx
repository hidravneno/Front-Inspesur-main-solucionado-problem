import { z } from 'zod'

export const caracteristicasValidations = z
  .object({
    id: z.number().int(),
    accionamiento: z.string(),
    otrosAccionamiento: z.string().nullable(),
    cuartoMaquinas: z.string(),
    cuartoMaquinasNo: z.string().nullable(),
    cuartoPoleas: z.string(),
    recinto: z.string(),
    numPersonas: z.coerce.number().int().min(0, 'Debe ser un número positivo'),
    cargaNominal: z.coerce.number().int().min(0, 'Debe ser un número positivo'),
    numParadas: z.coerce.number().int().min(0, 'Debe ser un número positivo'),
    recorrido: z.coerce.number().int().min(0, 'Debe ser un número positivo'),
    velocidadNominal: z.coerce
      .number()
      .int()
      .min(0, 'Debe ser un número positivo'),
    cables: z.string().min(1, 'Este campo no puede estar vacio'),
    tipoPuertasCabina: z.string(),
    tipoPuertasPiso: z.string(),
  })
  .omit({
    id: true,
  })

export const caracteristicasDefaultValues = {
  accionamiento: '',
  otrosAccionamiento: null,
  cuartoMaquinas: '',
  cuartoMaquinasNo: null,
  cuartoPoleas: '',
  recinto: '',
  numPersonas: 0,
  cargaNominal: 0,
  numParadas: 0,
  recorrido: 0,
  velocidadNominal: 0,
  cables: '',
  tipoPuertasCabina: '',
  tipoPuertasPiso: '',
}
