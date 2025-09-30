import { z } from 'zod'

const phoneValidation = /^[6789]\d{8}$/

export const contactFormSchema = z.object({
  nombre: z.string().min(2, 'Por favor, introduce un nombre válido'),
  email: z.string().email('Por favor, introduce un email válido'),
  telefono: z
    .string({ message: 'Solo puede contener números' })
    .regex(phoneValidation, {
      message: 'Teléfono inválido, debe de comenzar por 6, 7, 8 o 9',
    }),
  mensaje: z
    .string()
    .min(10, 'Por favor, introduce un mensaje de al menos 10 caracteres'),
})

export type ContactFormValues = z.infer<typeof contactFormSchema>

export const contactFormDefaultValues: ContactFormValues = {
  nombre: '',
  email: '',
  telefono: '',
  mensaje: '',
}
