import { apiFetch } from '@/utils/apiFetch'
import { DatosExpediente } from '@/features/expedientes/components/formularios/schemas/datosExpediente/DatosExpediente'

export const getDatosExpedienteByExpedienteId = async (id: string) => {
  const response = await apiFetch(`/datosExpediente/expediente/${id}`)
  return response
}

export const putDatosExpedienteById = async (
  id: number,
  data: DatosExpediente
) => {
  console.log('Data to Put:', data)
  console.log('Url: ', `/datosExpediente/${id}`)
  const response = await apiFetch(`/datosExpediente/${id}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data || {}),
  })
  return response
}

export const createDatosExpediente = async (
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  { id, ...data }: DatosExpediente,
  expedienteId: string | undefined
) => {
  console.log('Data to Put:', data, id)
  console.log('Url: ', `/datosExpediente/${expedienteId}`)
  const response = await apiFetch(`/datosExpediente/${expedienteId}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  })
  return response
}
