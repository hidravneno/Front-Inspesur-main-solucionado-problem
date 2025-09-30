import { z } from 'zod'

export const identificacionEquiposMedidaUtilizadosValidations = z
  .object({
    id: z.number().int(),
    multimetro: z.string().min(1, 'Este campo no puede estar vacio'),
    comprDiferenciales: z.string().min(1, 'Este campo no puede estar vacio'),
    comprobadorInstElectricas: z
      .string()
      .min(1, 'Este campo no puede estar vacio'),
    flexometro: z.string().min(1, 'Este campo no puede estar vacio'),
    calibre: z.string().min(1, 'Este campo no puede estar vacio'),
    dinamometro: z.string().min(1, 'Este campo no puede estar vacio'),
    tacometro: z.string().min(1, 'Este campo no puede estar vacio'),
    luxometro: z.string().min(1, 'Este campo no puede estar vacio'),
  })
  .omit({
    id: true,
  })

export const identificacionEquiposMedidaUtilizadosDefaultValues = {
  multimetro: '',
  comprDiferenciales: '',
  comprobadorInstElectricas: '',
  flexometro: '',
  calibre: '',
  dinamometro: '',
  tacometro: '',
  luxometro: '',
}
