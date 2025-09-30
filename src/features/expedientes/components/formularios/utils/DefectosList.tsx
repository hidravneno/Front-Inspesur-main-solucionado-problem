import { useState } from 'react'
import { putComentarioById } from '@/data/tomaDatos'
import { CheckCircle2, Loader2 } from 'lucide-react'
import { toast } from '@/hooks/use-toast'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Textarea } from '@/components/ui/textarea'
import { Toaster } from '@/components/ui/toaster'
import { TomaDatos } from '@/features/expedientes/components/formularios/schemas/tomaDatos/TomaDeDatos'

export const DefectosList = ({
  data,
  onChange,
}: {
  data: TomaDatos
  onChange: (data: TomaDatos) => void
}) => {
  const [isLoading, setIsLoading] = useState(false)
  const [selectedDefectoId, setSelectedDefectoId] = useState<number | null>(
    null
  )

  const handleCommentChange = (
    comprobacionId: number,
    detalleId: number,
    defectoId: number,
    comentario: string
  ) => {
    const updatedComprobaciones = data.comprobaciones.map((comprobacion) => {
      if (comprobacion.id === comprobacionId) {
        return {
          ...comprobacion,
          comprobacionesDetalle: comprobacion.comprobacionesDetalle.map(
            (detalle) => {
              if (detalle.id === detalleId) {
                return {
                  ...detalle,
                  defectosDetalle: detalle.defectosDetalle.map((defecto) => {
                    if (defecto.defectosDetalleId === defectoId) {
                      return { ...defecto, comentario }
                    }
                    return defecto
                  }),
                }
              }
              return detalle
            }
          ),
        }
      }
      return comprobacion
    })
    onChange({ ...data, comprobaciones: updatedComprobaciones })
  }

  const handleSaveComment = async (id: number, comentario: string) => {
    setIsLoading(true)
    setSelectedDefectoId(id)
    let response

    if (!id) response = { error: 'Error al crear el comentario' }
    else if (!comentario)
      response = { error: 'El comentario no puede estar vacio' }
    else response = await putComentarioById(id, comentario)

    setIsLoading(false)
    return toastStatus(response)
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
      setSelectedDefectoId(null)
    }
  }

  return (
    <div className='w-full max-w-full p-4'>
      <Accordion type='single' collapsible className='w-full'>
        {data.comprobaciones
          .filter((comprobacion) =>
            comprobacion.comprobacionesDetalle.some(
              (detalle) => detalle.estado === 'D'
            )
          )
          .map((comprobacion) => (
            <AccordionItem
              key={comprobacion.id}
              value={`comprobacion-${comprobacion.id}`}
            >
              <AccordionTrigger className='text-lg font-medium'>
                {comprobacion.codigo}. {comprobacion.nombre}
              </AccordionTrigger>
              <AccordionContent>
                <div className='pl-4'>
                  <Accordion type='single' collapsible className='w-full'>
                    {comprobacion.comprobacionesDetalle
                      .filter((detalle) => detalle.estado === 'D')
                      .map((detalle) => (
                        <AccordionItem
                          key={detalle.id}
                          value={`detalle-${detalle.id}`}
                        >
                          <AccordionTrigger className='flex items-center justify-start'>
                            <Badge
                              className='mr-2 bg-red-500 text-white'
                              variant='outline'
                            >
                              {detalle.estado || 'Sin estado'}
                            </Badge>
                            <span>
                              {detalle.codigo}. {detalle.nombre}
                            </span>
                          </AccordionTrigger>
                          <AccordionContent>
                            <div className='mt-2 space-y-4'>
                              {detalle.defectosDetalle.length > 0 ? (
                                detalle.defectosDetalle.map((defecto) => (
                                  <Card
                                    key={defecto.defectosDetalleId}
                                    className='w-full'
                                  >
                                    <CardHeader>
                                      <CardTitle className='text-base'>
                                        {defecto.id
                                          ? 'Defecto'
                                          : 'Nuevo defecto'}{' '}
                                        {defecto.defecto}
                                      </CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                      <div className='space-y-2'>
                                        <label
                                          htmlFor={`comment-${defecto.defectosDetalleId}`}
                                          className='text-sm font-medium'
                                        >
                                          Comentario:
                                        </label>
                                        <Textarea
                                          id={`comment-${defecto.defectosDetalleId}`}
                                          placeholder='Escribe un comentario sobre este defecto...'
                                          value={defecto.comentario || ''}
                                          onChange={(e) =>
                                            handleCommentChange(
                                              comprobacion.id,
                                              detalle.id,
                                              defecto.defectosDetalleId,
                                              e.target.value.toUpperCase()
                                            )
                                          }
                                          className='min-h-[100px]'
                                        />
                                      </div>
                                      <Toaster />
                                    </CardContent>
                                    <CardFooter>
                                      <Button
                                        className='w-full'
                                        disabled={isLoading}
                                        variant='outline'
                                        onClick={() =>
                                          handleSaveComment(
                                            defecto.id,
                                            defecto.comentario || ''
                                          )
                                        }
                                      >
                                        {isLoading &&
                                        defecto.id === selectedDefectoId ? (
                                          <Loader2 className='animate-spin' />
                                        ) : (
                                          'Guardar comentario'
                                        )}
                                      </Button>
                                    </CardFooter>
                                  </Card>
                                ))
                              ) : (
                                <p className='italic text-muted-foreground'>
                                  No hay defectos registrados
                                </p>
                              )}
                            </div>
                          </AccordionContent>
                        </AccordionItem>
                      ))}
                  </Accordion>
                </div>
              </AccordionContent>
            </AccordionItem>
          ))}
      </Accordion>
    </div>
  )
}
