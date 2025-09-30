import { apiFetch } from '@/utils/apiFetch'
import {
  ExpedienteCreate,
  ExpedienteSave,
} from '@/features/expedientes/components/formularios/schemas/expedientes/Expediente'
import { DocumentosAdjuntosPost } from '@/features/expedientes/components/formularios/schemas/expedientes/documentosAdjuntos'

export const getAllExpedientes = async () => {
  const response = await apiFetch('/expedientes/all')
  return response
}

//Funcion que ha sido modificada en el backend
export const getExpedienteByPages = async (pagination: {
  page?: number
  pageSize?: number
}) => {
  const { page = 1, pageSize = 10 } = pagination

  const url = pageSize
    ? `/expedientes/pages/${page}?pageSize=${pageSize}`
    : `/expedientes/pages/${page}`

  const response = await apiFetch(url)
  return response
}

export const getExpedienteById = async (id: string) => {
  const response = await apiFetch(`/expedientes/${id}`)
  return response
}

export const createExpediente = async (
  tipoAscensor: string,
  data?: ExpedienteCreate
) => {
  const response = await apiFetch(`/expedientes/${tipoAscensor}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data || {}),
  })

  return response
}

export const createDocumentosAdjuntosByExpedienteId = async (
  expedienteId: string,
  data: DocumentosAdjuntosPost
) => {
  const response = await apiFetch(
    `/expedientes/documentosAdjuntos/${expedienteId}`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data || {}),
    }
  )

  return response
}

export const saveExpediente = async (data: ExpedienteSave) => {
  const response = await apiFetch('/expedientes/save', {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  })

  return response
}

export const versionarExpediente = async (id: string) => {
  const response = await apiFetch(`/expedientes/versionar/${id}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({}),
  })
  return response
}

export const segundaInspeccion = async (id: string) => {
  const response = await apiFetch(`/expedientes/segundaInspeccion/${id}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({}),
  })
  return response
}

export const firmarExpediente = async (id: string) => {
  const response = await apiFetch(`/expedientes/firmar/${id}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({}),
  })
  return response
}

export const deleteExpedienteById = async (id: string) => {
  const response = await apiFetch(`/expedientes/${id}`, {
    method: 'DELETE',
  })

  return response
}
