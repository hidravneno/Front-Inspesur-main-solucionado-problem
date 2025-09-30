import { z } from 'zod'

export const clienteSchema = z
  .object({
    id: z.number().int(),
    nombre: z
  .string()
  .min(1, 'El nombre al menos ha de tener un caracter')
  .regex(/^[a-zA-ZáéíóúÁÉÍÓÚñÑ0-9\s]+$/, 'Solo se permiten letras, números y espacios'),
    nifCliente: z
      .string()
      .regex(
        /^[A-Z]?\d{8}[A-Z]?$/,
        'Los números fiscales deben empezar o terminar con una letra y contener 8 números'
      ),
    direccion: z.string().optional().nullable().or(z.literal('')),
    codigoPostal: z
      .number()
      .positive({ message: 'El código postal debe ser positivo' })
      .min(10000, { message: 'El código postal debe tener 5 dígitos' })
      .max(99999, { message: 'El código postal debe tener 5 dígitos' })
      .optional()
      .nullable(),
    poblacion: z
      .string()
      .min(1, 'La población no puede estar vacía')
      .regex(
        /^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s-]+$/,
        'La población solo puede contener letras y espacios'
      )
      .optional()
      .nullable(),
    provincia: z
      .string()
      .min(1, 'La provincia no puede estar vacía')
      .regex(
        /^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s-]+$/,
        'La provincia solo puede contener letras y espacios'
      )
      .optional()
      .nullable(),
    contacto: z.string().email().optional().nullable().or(z.literal('')),
    telefono1: z
      .string()
      .min(9, 'El telefóno ha debe tener 9 digitos.')
      .regex(
        /^[6789]\d{8}$/,
        'El número debe empezar con 6, 7, 8 o 9 y tener 9 dígitos'
      )
      .optional()
      .nullable(),
    telefono2: z
      .optional(
        z
          .string()
          .min(9, 'El telefóno ha debe tener 9 digitos.')
          .regex(
            /^[6789]\d{8}$/,
            'El número debe empezar con 6, 7, 8 o 9 y tener 9 dígitos'
          )
      )
      .optional()
      .nullable(),
    quierePresentar: z.boolean().optional().default(false),
    createdAt: z.string(),
  })
  .omit({
    createdAt: true,
  })

export type Cliente = z.infer<typeof clienteSchema>

export const clienteDefaultValues = {
  id: 0,
  nombre: '',
  nifCliente: '',
  direccion: null,
  codigoPostal: null,
  poblacion: null,
  provincia: null,
  contacto: null,
  telefono1: null,
  telefono2: null,
  quierePresentar: false,
}
