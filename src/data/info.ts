import { apiFetch } from '@/utils/apiFetch'
import { ContactFormValues } from '@/features/landing/schemas/contactForm'
import { SolicitudInspeccion } from '@/features/landing/schemas/solicitudInspeccion'

export const createSolicitudInspeccion = async (data: SolicitudInspeccion) => {
  const authorized = false

  const response = await apiFetch(
    '/info/solicitudInspeccion',
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data || {}),
    },
    authorized
  )
  return response
}

export const getAllSolicitudesInspeccion = async () => {
  const authorized = false

  const data = await apiFetch(
    '/info/solicitudInspeccion/all',
    undefined,
    authorized
  )
  return data
}

export const sendSolicitudInformacion = async (data: ContactFormValues) => {
  const authorized = false

  const response = await apiFetch(
    '/info/solicitudInformacion',
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data || {}),
    },
    authorized
  )
  return response
}
