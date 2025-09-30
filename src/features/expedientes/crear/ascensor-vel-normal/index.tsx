import { Suspense } from 'react'
import { createExpediente } from '@/data/expedientes'
import { useFetch } from '@/hooks/useFetch'
import { Spinner } from '@/components/ui/spinner'
import ErrorMessage from '@/features/errors/errorMessage'
import Formularios from '@/features/expedientes/components/formularios/Formularios'
import { useSearch } from '@tanstack/react-router'

export default function CrearAscensorVelNormal() {
  return (
    <Suspense fallback={<Spinner />}>
      <CrearForm />
    </Suspense>
  )
}

function CrearForm() {
  const { data, loading, error } = useFetch<any, void>(
    () => createExpediente('normal'),
    undefined,
    'expediente-normal'
  )

  // ✅ obtener prefill desde search params
  const { prefill } = useSearch({
  from: "/_authenticated/expedientes/crear/normal",
}) as { prefill?: string }

  const prefillData = prefill ? JSON.parse(prefill) : null

  if (data) {
    let finalData = { ...data }
    const dataStored = sessionStorage.getItem(data.id)
    if (dataStored) finalData = { ...finalData, ...JSON.parse(dataStored) }
    if (prefillData) finalData = { ...finalData, ...prefillData }

    return <Formularios data={finalData} isEditing={true} isCreating={true} />
  }

  if (loading) return <Spinner />
  if (error) return <ErrorMessage message={`Error: ${error}`} />
  if (!data) return <ErrorMessage message="Error: No se encontraron datos" />

  return <Formularios data={data} isEditing={true} isCreating={true} />
}

