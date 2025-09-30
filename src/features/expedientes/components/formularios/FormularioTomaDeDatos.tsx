import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import {
  createTomaDatos,
  createDocumentos,
  putComprobacionesDetalleValues,
  putNotasById,
} from '@/data/tomaDatos'
import { CheckCircle2, Loader2 } from 'lucide-react'
import { toast } from '@/hooks/use-toast'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import {
  Form,
  FormField,
  FormItem,
  FormControl,
  FormMessage,
} from '@/components/ui/form'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Textarea } from '@/components/ui/textarea'
import { Toaster } from '@/components/ui/toaster'
import {
  tomaDatosdefaultValues,
  tomaDatosSchema,
  TomaDatos,
} from '@/features/expedientes/components/formularios/schemas/tomaDatos/TomaDeDatos'
import { DefectosList } from '@/features/expedientes/components/formularios/utils/DefectosList'
import { UploadTomaDatos } from '@/features/expedientes/components/formularios/utils/UploadTomaDatos'
import { DocumentDrop } from './utils/DocumentDrop'
import { RecursiveAccordion } from './utils/RecursiveAccordion'

export function FormularioTomaDeDatos({
  isEditing,
  isCreating,
  data,
  expedienteId,
  expedienteCodigo,
  tipoAscensor,
  sesionesTrabajoManuales,   // añadido
  onChange,
}: {
  isEditing: boolean
  isCreating: boolean
  data: TomaDatos
  expedienteId: string | undefined
  expedienteCodigo?: string
  tipoAscensor: 'lenta' | 'normal' | undefined
  sesionesTrabajoManuales?: {
    fechaInicio?: number
    fechaFinal?: number
    direccionInicio?: string
    direccionFinal?: string
  }
  onChange: (data: TomaDatos) => void
}) {

  const form = useForm<TomaDatos>({
    resolver: zodResolver(tomaDatosSchema),
    defaultValues: tomaDatosdefaultValues,
  })
  const [isLoading, setIsLoading] = useState(false)
  const [comprobaciones, setComprobaciones] = useState<
    TomaDatos['comprobaciones'] | null
  >(null)
  const [updatedDocs, setUpdatedDocs] = useState<TomaDatos['documentos']>([])
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  console.log('Notas: ', data)

  useEffect(() => {
    const fetchData = async () => {
      setErrorMsg(null) // Limpiar error anterior
      const urlToFetch =
        tipoAscensor === 'lenta'
          ? '/data/comprobaciones-ascensor-vel-lenta-data.json'
          : tipoAscensor === 'normal'
            ? '/data/comprobaciones-ascensor-vel-normal-data.json'
            : ''

      if (!urlToFetch) {
        setErrorMsg('No se han podido cargar los datos de las comprobaciones.')
        return
      }

      const response = await fetch(urlToFetch)
      if (!response.ok) {
        setErrorMsg(`No se ha encontrado el archivo JSON (${response.status})`)
        return
      }

      let data
      try {
        data = await response.json()
      } catch (_) {
        setErrorMsg('El archivo JSON está vacío o es inválido.')
        return
      }

      if (!data || !Array.isArray(data.comprobaciones)) {
        setErrorMsg('El archivo JSON no contiene comprobaciones válidas.')
        return
      }

      setComprobaciones(data.comprobaciones)
    }
    fetchData()
  }, [tipoAscensor])

  useEffect(() => {
    if (data) {
      form.reset({
        ...data,
      })
    }
  }, [data, form])

  function flatData(comprobaciones: TomaDatos['comprobaciones']) {
    return comprobaciones.flatMap((c) =>
      c.comprobacionesDetalle.map((detalle) => {
        const id = detalle.comprobacionesDetalleValuesId ?? null

        const comprobacionDetalleValues = {
          id,
          estado: detalle.estado,
          archivo: detalle.archivo,
          defectosDetalle: detalle.defectosDetalle.map((d) => ({
            defectosDetalleId: d.defectosDetalleId,
          })),
        }

        return {
          comprobacionDetalleValues: comprobacionDetalleValues,
          tomasDatosId: data.id,
          comprobacionesDetalleId: detalle.id,
        }
      })
    )
  }

  async function putComprobaciones(
    comprobaciones: TomaDatos['comprobaciones'],
    flatComprobaciones: ReturnType<typeof flatData>,
    id: number
  ) {
    const response = await putComprobacionesDetalleValues(
      flatComprobaciones,
      id
    )

    if (response.success && response.updatedIds) {
      const updatedIds = response.updatedIds
      const newIds = updatedIds.filter((id: number) => id !== null)

      let index = 0
      comprobaciones.forEach((c) => {
        c.comprobacionesDetalle.forEach((detalle) => {
          if (
            detalle.comprobacionesDetalleValuesId === null ||
            detalle.comprobacionesDetalleValuesId === undefined
          ) {
            detalle.comprobacionesDetalleValuesId = newIds[index]
          }
          detalle.defectosDetalle.forEach((defecto, defIndex) => {
            if (
              detalle.comprobacionesDetalleValuesId &&
              response.defectosDetalleIds[detalle.comprobacionesDetalleValuesId]
            ) {
              defecto.id =
                response.defectosDetalleIds[
                  detalle.comprobacionesDetalleValuesId
                ][defIndex]
            }
          })
          index++
        })
      })

      onChange({
        ...data,
        id,
        comprobaciones: [...comprobaciones],
      } as TomaDatos)

      return response
    }

    return { error: 'No se han actualizado los datos' }
  }

  async function handleSaveComprobaciones(
    comprobaciones: TomaDatos['comprobaciones']
  ) {
    setIsLoading(true)
    let response
    const flatComprobaciones = flatData(comprobaciones)
    console.log('Flat Comprobaciones:', flatComprobaciones)
    if (isCreating || data.id === 0) {
      if (data.id && data.id !== 0) {
        response = await putComprobaciones(
          comprobaciones,
          flatComprobaciones,
          data.id
        )
      } else {
        response = await createTomaDatos(expedienteId)
        console.log('***Response:', response)
        if (response.success) {
          const { id } = response.data.tomaDatos
          console.log('***ID:', id)
          onChange({
            ...data,
            id: id,
          } as TomaDatos)
          response = await putComprobaciones(
            comprobaciones,
            flatComprobaciones,
            id
          )
        }
      }
    } else if (!isCreating && isEditing) {
      response = await putComprobaciones(
        comprobaciones,
        flatComprobaciones,
        data.id
      )
    } else response = { error: 'No esta en modo creación ni edición' }

    toastStatus(response)
  }

  async function handleSaveNotas(notas: TomaDatos['notas']) {
    setIsLoading(true)
    const response = await putNotasById(data.id, notas)
    toastStatus(response)
  }



async function handleSaveDocumentos(documentos: TomaDatos['documentos']) {
  setIsLoading(true)

  try {
    // 1) Asegurarnos de que existe la entidad tomaDatos (data.id)
    let tomaId = data?.id ?? 0
    if (!tomaId || tomaId === 0) {
      const createResp = await createTomaDatos(expedienteId)
      if (!createResp || !createResp.success) {
        return toastStatus({ error: 'No se pudo crear la toma de datos antes de subir documentos' })
      }
      tomaId = createResp.data.tomaDatos.id
      // Actualizamos el estado padre/local con el nuevo id
      onChange({
        ...data,
        id: tomaId,
      } as TomaDatos)
    }

    // 2) Asignar tomasDatosId a los updatedDocs (por si no lo tenían)
    const docsForUpload = updatedDocs.map((d) => ({
      ...d,
      tomasDatosId: d.tomasDatosId ?? tomaId,
    }))

    // 3) Construimos la clave expediente (prioriza la prop expedienteCodigo si la recibes)
    // Usa expedienteCodigo pasado como prop, si no fallback a expedienteId
    const expedienteKeyRaw = expedienteCodigo ?? expedienteId ?? ''
    const expedienteKey = expedienteKeyRaw && expedienteKeyRaw !== 'NA' ? expedienteKeyRaw : expedienteId ?? ''

    // 4) Subir a Cloudinary (UploadTomaDatos devuelve objetos con archivo = secure_url)
    const documentosUploads = await UploadTomaDatos(docsForUpload, {
      expedienteCodigo: expedienteKey,
      fecha: sesionesTrabajoManuales?.fechaInicio?.toString(),
      localizacion: sesionesTrabajoManuales?.direccionInicio,
    })

    if (!documentosUploads || documentosUploads.length === 0)
      return toastStatus({ error: 'No hay documentos nuevos para subir' })

    // 5) Construir el payload EXACTO que espera tu API: sólo campos permitidos
    // Añadimos `id: 0` para respetar el tipo que requiere id en la petición (nuevo)
    const payload = documentosUploads.map((u) => ({
      id: (u as any).id ?? 0,
      nombre: u.nombre,
      archivo: u.archivo, // URL de Cloudinary
      tipo: u.tipo,
      tomasDatosId: u.tomasDatosId ?? tomaId,
    }))

    console.log('Payload a createDocumentos:', payload)

    // 6) Llamada al backend para crear documentos
    const response = await createDocumentos(payload)

    if (response.error) return toastStatus(response)

    if (response.createdIds.length !== payload.length)
      return toastStatus({ error: 'No se han creado todos los documentos' })

    // 7) asociamos ids devueltos a los objetos locales (documentosUploads)
    const createdIds = response.createdIds
    documentosUploads.forEach((doc, index) => {
      doc.id = createdIds[index]
    })

    // 8) Actualizamos data y limpiamos
    onChange({
      ...data,
      documentos: [...documentos, ...documentosUploads],
    } as TomaDatos)
    setUpdatedDocs([])
    toastStatus(response)
  } catch (err: any) {
    console.error('Error en handleSaveDocumentos:', err)
    toastStatus({ error: err?.message || String(err) })
  } finally {
    setIsLoading(false)
  }
}


  type ResponseType = {
    error?: string
    status?: number
  }

  function toastStatus(response: ResponseType) {
    try {
      if (response.error) {
        throw new Error('Error en la respuesta: ' + response.error)
      } else {
        toast({
          variant: 'default',
          title: 'Exito',
          description: (
            <div className='flex items-center gap-2'>
              <CheckCircle2 className='h-5 w-5 text-green-500' />
              <span className='text-green-700'>
                Los datos han sido enviados correctamente.
              </span>
            </div>
          ),
          duration: 3000,
          className: 'bg-white border border-gray-100 shadow-lg w-fit mx-auto',
        })
      }
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: `Ha ocurrido un error: ${response.error}`,
        duration: 3000,
        className: 'border border-red-800 shadow-lg w-fit mx-auto',
      })
      console.error(error)
    } finally {
      setIsLoading(false)
    }
  }

  if (errorMsg) {
    return (
      <div className='flex h-full w-full items-center justify-center pt-20'>
        <div className='mb-4 rounded border border-red-400 bg-red-100 px-4 py-3 text-red-700'>
          {errorMsg}
        </div>
      </div>
    )
  }

  return (
    <Form {...form}>
      <div className='w-full space-y-6 pt-8'>
        <Card>
          <CardContent className='p-6'>
            <Tabs defaultValue='comprobaciones' className='w-full'>
              <TabsList className='grid w-full grid-cols-4'>
                <TabsTrigger className='hidden sm:block' value='comprobaciones'>
                  Comprobaciones
                </TabsTrigger>
                <TabsTrigger className='sm:hidden' value='comprobaciones'>
                  Compr
                </TabsTrigger>
                <TabsTrigger value='defectos'>Defectos</TabsTrigger>
                <TabsTrigger value='notas'>Notas</TabsTrigger>
                <TabsTrigger className='hidden sm:block' value='documentos'>
                  Documentos
                </TabsTrigger>
                <TabsTrigger className='sm:hidden' value='documentos'>
                  Docs
                </TabsTrigger>
              </TabsList>
              <TabsContent value='comprobaciones' className='mt-2'>
                <RecursiveAccordion
                  data={data}
                  comprobaciones={comprobaciones}
                  isEditing={isEditing}
                  onChange={onChange}
                />
                <Button
                  onClick={() => handleSaveComprobaciones(data.comprobaciones)}
                  className='w-full'
                  disabled={isLoading}
                >
                  {isLoading ? <Loader2 className='animate-spin' /> : 'Guardar'}
                </Button>
              </TabsContent>
              <TabsContent value='defectos'>
                <DefectosList data={data} onChange={onChange} />
              </TabsContent>
              <TabsContent value='notas'>
                <FormField
                  control={form.control}
                  name='notas.texto'
                  render={({ field }) => (
                    <FormItem>
                      <FormControl>
                        <Textarea
                          placeholder='Escriba aquí sus notas...'
                          className='min-h-[200px]'
                          {...field}
                          value={field.value}
                          readOnly={!isEditing}
                          onChange={(e) => {
                            const value = e.target.value.toUpperCase()
                            field.onChange(value)
                            onChange({
                              ...data,
                              notas: {
                                ...data.notas,
                                texto: value,
                              },
                            } as TomaDatos)
                          }}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button
                  onClick={() => handleSaveNotas(data.notas)}
                  className='w-full'
                  disabled={isLoading}
                >
                  {isLoading ? <Loader2 className='animate-spin' /> : 'Guardar'}
                </Button>
              </TabsContent>
              <TabsContent value='documentos'>
                <DocumentDrop
                  data={data}
                  isEditing={isEditing}
                  updatedDocs={updatedDocs}
                  setUpdatedDocs={setUpdatedDocs}
                  onChange={onChange}
                />
                <Button
                  onClick={() => handleSaveDocumentos(data.documentos)}
                  className='w-full'
                  disabled={isLoading}
                >
                  {isLoading ? <Loader2 className='animate-spin' /> : 'Guardar'}
                </Button>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>
      <Toaster />
    </Form>
  )
}
