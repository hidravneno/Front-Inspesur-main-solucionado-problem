import { apiFetch } from '@/utils/apiFetch'
import {
  ComprobacionesDetalleValuesPut,
  TomaDatos,
} from '@/features/expedientes/components/formularios/schemas/tomaDatos/TomaDeDatos'

export const getTomaDatosByExpedienteId = async (id: string) => {
  const response = await apiFetch(`/tomasDatos/expediente/${id}`)
  return response
}

export const putNotasById = async (
  tomasDatosId: number,
  data: TomaDatos['notas']
) => {
  console.log('Data to Put:', data)
  console.log('Url: ', `/tomasDatos/notas/${tomasDatosId}`)
  const response = await apiFetch(
    `/tomasDatos/notas/tomasDatos/${tomasDatosId}`,
    {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data || {}),
    }
  )

  return response
}

// Esta función envía un solo lote
const putComprobacionesDetalleValuesBatch = async (
  batch: ComprobacionesDetalleValuesPut,
  id: number
) => {
  const response = await apiFetch(
    `/tomasDatos/${id}/comprobaciones/detalle/values`,
    {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(batch),
    }
  )
  return response
}

// Esta función divide en lotes y acumula resultados
export const putComprobacionesDetalleValues = async (
  data: ComprobacionesDetalleValuesPut,
  id: number,
  batchSize = 1
) => {
  let allUpdatedIds: number[] = []
  let allDefectosDetalleIds: Record<string, any> = {}

  for (let i = 0; i < data.length; i += batchSize) {
    const batch = data.slice(i, i + batchSize)
    const response = await putComprobacionesDetalleValuesBatch(batch, id)
    if (response?.updatedIds) {
      allUpdatedIds = allUpdatedIds.concat(response.updatedIds)
    }
    if (response?.defectosDetalleIds) {
      allDefectosDetalleIds = {
        ...allDefectosDetalleIds,
        ...response.defectosDetalleIds,
      }
    }
  }

  return {
    success: true,
    updatedIds: allUpdatedIds,
    defectosDetalleIds: allDefectosDetalleIds,
  }
}

export const createTomaDatos = async (expedienteId: string | undefined) => {
  console.log('Data to Create:', expedienteId)
  const response = await apiFetch(`/tomasDatos/${expedienteId}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({}),
  })

  console.log('Response:', response)

  return response
}

export const createDocumentos = async (
  data: TomaDatos['documentos'] | null = null
) => {
  const response = await apiFetch(`/tomasDatos/documentos`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  })

  return response
}

export const putComentarioById = async (id: number, comentario: string) => {
  const response = await apiFetch(
    `/tomasDatos/comprobacionesDetalleValues/comentario/${id}`,
    {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ comentario }),
    }
  )

  return response
}

export const deleteDocumentosById = async (id: number) => {
  const response = await apiFetch(`/tomasDatos/documentos/${id}`, {
    method: 'DELETE',
  })

  return response
}
