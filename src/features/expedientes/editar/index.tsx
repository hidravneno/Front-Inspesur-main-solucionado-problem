import { Suspense } from 'react'
import { useSearch } from '@tanstack/react-router'
import { getExpedienteById } from '@/data/expedientes'
import { useFetch } from '@/hooks/useFetch'
import { Spinner } from '@/components/ui/spinner'
import ErrorMessage from '@/features/errors/errorMessage'
import Formularios from '@/features/expedientes/components/formularios/Formularios'
import { Expediente } from '@/features/expedientes/components/formularios/schemas/expedientes/Expediente'

export default function Editar() {
  return (
    <Suspense fallback={<Spinner />}>
      <EditarForm />
    </Suspense>
  )
}

function EditarForm() {
  const { id } = useSearch({ from: '/_authenticated/expedientes/editar' })

  const {
    data,
    loading,
    error,
  }: {
    data: Expediente | null
    loading: boolean
    error: string | null
  } = useFetch(getExpedienteById, id, id)

  if (loading) return <Spinner />
  if (data?.firmado)
    return (
      <ErrorMessage message='El expediente está firmado y no se puede editar' />
    )
  if (error) return <ErrorMessage message={`Error: ${error}`} />
  if (!data) return <ErrorMessage message='Error: No se encontraron datos' />

  return <Formularios data={data} isEditing={true} isCreating={false} />
}
