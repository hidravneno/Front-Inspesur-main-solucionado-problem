import { z } from 'zod'

export const ascensorValidations = z
  .object({
    id: z.number().int(),
    titular: z.string().min(1, 'Este campo no puede estar vacio'),
    emplazamiento: z.string().min(1, 'Este campo no puede estar vacio'),
    poblacion: z
      .string()
      .min(2, 'El nombre debe tener al menos dos caracteres')
      .regex(
        /^[^0-9]*$/, // Esta regex asegura que no haya dígitos
        'El nombre no puede contener números'
      ),
    tipoEdificio: z.string(),
    otrosTipoEdificio: z.string().nullable(),
    marcaFabricante: z.string().min(1, 'Este campo no puede estar vacio'),
    empresaInstaladora: z.string().min(1, 'Este campo no puede estar vacio'),
    empresaConservadora: z.string().min(1, 'Este campo no puede estar vacio'),
    cifConservadora: z.string().min(1, 'Este campo no puede estar vacio'),
    fechaPuestaServicio: z.string().optional().nullable(),
    legislacion: z.string(),
    otrosLegislacion: z.string().nullable(),
    normativaAplicacion: z.string(),
    normaArmonizada: z.string(),
  })
  .omit({
    id: true,
  })

export const ascensorDefaultValues = {
  titular: '',
  emplazamiento: '',
  poblacion: '',
  tipoEdificio: '',
  otrosTipoEdificio: null,
  marcaFabricante: '',
  empresaInstaladora: '',
  empresaConservadora: '',
  cifConservadora: '',
  fechaPuestaServicio: null,
  legislacion: '',
  otrosLegislacion: null,
  normativaAplicacion: '',
  normaArmonizada: '',
}
