import { z } from 'zod'
import {
  fourYearsMoreTimerMilisec,
  todayTimerMilisec,
} from '@/features/expedientes/components/formularios/utils/get-today-timer-milisec'

export const estadoFechasExpedienteSchema = z
  .object({
    id: z.number().int(),
    fechaInspeccion: z.number(),
    fechaLimiteCorreccion: z.number().optional().nullable(),
    fechaProximaInspeccion: z.number().optional().nullable(),
    fechaRenovacion: z.number().optional().nullable(),
  })
  .omit({ id: true })

export const estadoFechasExpedienteDefaultsValues = {
  fechaInspeccion: todayTimerMilisec,
  fechaLimiteCorreccion: null,
  fechaProximaInspeccion: null,
  fechaRenovacion: fourYearsMoreTimerMilisec,
}
