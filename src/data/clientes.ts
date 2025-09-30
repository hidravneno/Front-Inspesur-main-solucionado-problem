import { apiFetch } from '@/utils/apiFetch'
import { Cliente } from '@/features/expedientes/components/formularios/schemas/clientes/Cliente'

export const getClienteByExpedienteId = async (id: string) => {
  const data = await apiFetch(`/clientes/expediente/${id}`)
  return data
}

export const getClientesByPages = async (pagination: {
  page?: number
  pageSize?: number
}) => {
  const { page = 1, pageSize = 10 } = pagination

  const url = pageSize
    ? `/clientes/pages/${page}?pageSize=${pageSize}`
    : `/clientes/pages/${page}`

  const response = await apiFetch(url)
  return response
}

export const putClienteById = async (id: number, data: Cliente) => {
  const response = await apiFetch(`/clientes/${id}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data || {}),
  })
  return response
}

export const createCliente = async (
  { id: _id, ...data }: Cliente,
  expedienteId: string | undefined
) => {
  const response = await apiFetch(`/clientes/${expedienteId}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ ...data, expedienteId }),
  })
  return response
}
