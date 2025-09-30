import { z } from 'zod'

export const solicitudInspeccionSchema = z.object({
  id: z.number().optional(),
  estado: z
    .enum(['pendiente', 'aceptada', 'rechazada'], {
      message: 'Estado inválido',
    })
    .optional(),
  tipoInspeccion: z
    .string()
    .min(1, { message: 'El tipo de inspección es requerido' }),
  tipoAscensor: z
    .string()
    .min(1, { message: 'El tipo de ascensor es requerido' }),
  titular: z.string().min(1, { message: 'El titular es requerido' }),
  cifNif: z
    .string()
    .regex(
      /^[A-Z]?\d{8}[A-Z]?$/,
      'Los números fiscales deben empezar o terminar con una letra y contener 8 números'
    ),
  direccionFiscal: z.string().optional().or(z.literal('')),
  direccionInstalacion: z
    .string()
    .min(1, { message: 'La dirección de instalación es requerida' }),
  nombreContacto: z
    .string()
    .min(1, { message: 'El nombre del contacto es requerido' }),
  posicionContacto: z.enum(['presidente', 'administrador', 'titular', 'otro'], {
    message: 'Posición del contacto inválida',
  }),
  telefonoContacto: z
    .string()
    .min(9, 'El telefóno ha debe tener 9 digitos.')
    .regex(
      /^[6789]\d{8}$/,
      'El número debe empezar con 6, 7, 8 o 9 y tener 9 dígitos'
    ),
  emailContacto: z.string().email({ message: 'Email de contacto inválido' }),
  empresaMantenimiento: z
    .string()
    .min(1, { message: 'La empresa de mantenimiento es requerida' }),
  raeAscensor: z.string().optional().or(z.literal('')),
  formaPago: z.enum(['recibo', 'transferencia', 'efectivo'], {
    message: 'Forma de pago inválida',
  }),
  numeroCuenta: z.string().optional(),
  createdAt: z.string().optional(),
})

export type SolicitudInspeccion = z.infer<typeof solicitudInspeccionSchema>
export interface SolicitudesResponse {
  solicitudes: SolicitudInspeccion
  pendientes: number
  aceptadas: number
  rechazadas: number
}

export const solicitudDefaultValues = {
  tipoInspeccion: '',
  tipoAscensor: '',
  titular: '',
  cifNif: '',
  direccionFiscal: '',
  direccionInstalacion: '',
  nombreContacto: '',
  posicionContacto: 'presidente' as
    | 'presidente'
    | 'administrador'
    | 'titular'
    | 'otro',
  telefonoContacto: '',
  emailContacto: '',
  empresaMantenimiento: '',
  raeAscensor: '',
  formaPago: 'transferencia' as 'recibo' | 'transferencia' | 'efectivo',
  numeroCuenta: '',
}
