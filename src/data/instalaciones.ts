import { apiFetch } from '@/utils/apiFetch'
import { Instalacion } from '@/features/expedientes/components/formularios/schemas/instalacion/Instalacion'

export const getInstalacionByExpedienteId = async (id: string) => {
  const response = await apiFetch(`/instalaciones/expediente/${id}`)
  return response
}

export const putInstalacionById = async (id: number, data: Instalacion) => {
  const response = await apiFetch(`/instalaciones/${id}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data || {}),
  })
  return response
}

export const createInstalacion = async (
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  { id, ...data }: Instalacion,
  expedienteId: string | undefined
) => {
  const response = await apiFetch(`/instalaciones/${expedienteId}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  })
  return response
}
