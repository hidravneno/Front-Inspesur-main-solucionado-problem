import { z } from 'zod'

export const inspeccionAnteriorValidations = z
  .object({
    id: z.number().int(),
    numCertificado: z.string().min(1, 'Este campo no puede estar vacio'),
    aportado: z.string(),
    fechaInspeccionAnterior: z.string(),
    existenciaDefectosLeves: z.string(),
    especificarDefectosLeves: z.string().nullable(),
  })
  .omit({
    id: true,
  })

export const inspeccionAnteriorDefaultValues = {
  numCertificado: '',
  aportado: '',
  fechaInspeccionAnterior: '',
  existenciaDefectosLeves: '',
  especificarDefectosLeves: null,
}
