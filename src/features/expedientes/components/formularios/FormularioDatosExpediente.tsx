import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import {
  createDatosExpediente,
  putDatosExpedienteById,
} from '@/data/datosExpediente'
import { CheckCircle2, Clock, Loader2 } from 'lucide-react'
import { toast } from '@/hooks/use-toast'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Toaster } from '@/components/ui/toaster'
import {
  DatosExpediente,
  datosExpedienteDefaultValues,
  datosExpedienteSchema,
} from '@/features/expedientes/components/formularios/schemas/datosExpediente/DatosExpediente'
import {
  formatDateTime,
  formatDate,
} from '@/features/expedientes/components/formularios/utils/format-date-time'

export function FormularioDatosExpediente({
  isEditing,
  isCreating,
  data,
  expedienteId,
  onStartTime,
  onEndTime,
  tiempo,
  onChange,
}: {
  isEditing: boolean
  isCreating: boolean
  data: DatosExpediente
  expedienteId: string | undefined
  onStartTime: number | null
  onEndTime: number | null
  tiempo: number | undefined
  onChange: (data: DatosExpediente) => void
}) {
  const form = useForm<DatosExpediente>({
    resolver: zodResolver(datosExpedienteSchema),
    defaultValues: datosExpedienteDefaultValues,
  })
  
  
  const [fechaLimiteTexto, setFechaLimiteTexto] = useState<string>(
  data.estadoFechasExpediente?.fechaLimiteCorreccion
    ? new Date(data.estadoFechasExpediente.fechaLimiteCorreccion).toLocaleDateString('es-ES')
    : ''
)


  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    if (data) {
      form.reset({
        ...data,
      })
    }
  }, [data, form])

  useEffect(() => {
  if (!isCreating || (!onStartTime && !onEndTime)) return

  const handleUpdate = async (
    cambios: Partial<DatosExpediente['sesionesTrabajoManuales']>
  ) => {
    const updatedData: DatosExpediente = {
      ...data,
      sesionesTrabajoManuales: {
        ...data.sesionesTrabajoManuales,
        ...cambios,
      },
    }

    onChange(updatedData)

    let response
    if (data.id) {
      response = await putDatosExpedienteById(data.id, updatedData)
    } else {
      response = await createDatosExpediente(updatedData, expedienteId)
      onChange({
        ...updatedData,
        id: response.data.id,
      })
    }
  }

  if (
    onStartTime &&
    data.sesionesTrabajoManuales.fechaInicio !== onStartTime
  ) {
    handleUpdate({ fechaInicio: onStartTime })
  }

  if (
    onEndTime &&
    data.sesionesTrabajoManuales.fechaFinal !== onEndTime
  ) {
    // Obtener la ubicación actual al parar
    navigator.geolocation.getCurrentPosition((position) => {
      const lat = position.coords.latitude.toFixed(6)
      const lon = position.coords.longitude.toFixed(6)
      const direccionFinal = `${lat}X${lon}`

      handleUpdate({
        fechaFinal: onEndTime,
        direccionFinal,
      })
    })
  }
}, [onStartTime, onEndTime, isCreating, data, expedienteId, onChange])


  async function onSubmit(data: DatosExpediente) {
    setIsLoading(true)
    try {
      let response
      if (isCreating) {
        if (data.id) response = await putDatosExpedienteById(data.id, data)
        else {
          response = await createDatosExpediente(data, expedienteId)
          onChange({
            ...data,
            id: response.data.id,
          } as DatosExpediente)
        }
      } else if (!isCreating && isEditing)
        response = await putDatosExpedienteById(data.id, data)
      else throw new Error('No esta en modo creación ni edición')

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
        description: 'Ha ocurrido un error al enviar los datos.',
        duration: 3000,
        className: 'border border-red-800 shadow-lg w-fit mx-auto',
      })
      console.error(error)
    } finally {
      setIsLoading(false)
    }
  }

  function onError() {
    toast({
      variant: 'destructive',
      title: 'Error',
      description: 'Por favor, corrija los errores en el formulario.',
      duration: 3000,
      className: 'border border-red-800 shadow-lg w-fit mx-auto',
    })
  }

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit, onError)}
        className='w-full space-y-6 pt-8'
      >
        <Card>
          <CardHeader>
            <CardTitle>Estado y Fechas</CardTitle>
          </CardHeader>
          <CardContent className='grid gap-6'>
            <div className='grid grid-cols-2 gap-4'>
              <FormField
                control={form.control}
                name='estadoFechasExpediente.fechaInspeccion'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className='hidden sm:block'>
                      Fecha Inspección
                    </FormLabel>
                    <FormLabel className='sm:hidden'>F. Inspección</FormLabel>
                    <FormControl>
                      <Input
                        type='date'
                        {...field}
                        value={formatDate(field.value)}
                        readOnly={!isEditing}
                        onChange={(e) => {
                          const value = e.target.value
                          field.onChange(formatDate(value))
                          onChange({
                            ...data,
                            estadoFechasExpediente: {
                              ...data.estadoFechasExpediente,
                              fechaInspeccion: new Date(value).getTime(),
                            },
                          } as DatosExpediente)
                        }}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
  control={form.control}
  name='estadoFechasExpediente.fechaLimiteCorreccion'
  render={({ field }) => (
    <FormItem>
      <FormLabel className='hidden sm:block'>
        Fecha límite de corrección
      </FormLabel>
      <FormLabel className='sm:hidden'>
        F. límite de corrección
      </FormLabel>
      <FormControl>
        <Input
          type='text'
          placeholder='dd/mm/aaaa'
          value={fechaLimiteTexto}
          readOnly={!isEditing}
          onChange={(e) => {
            setFechaLimiteTexto(e.target.value)
          }}
          onBlur={() => {
            const partes = fechaLimiteTexto.split('/')
            if (partes.length === 3) {
              const [dia, mes, anio] = partes.map(Number)
              const fecha = new Date(anio, mes - 1, dia)
              if (!isNaN(fecha.getTime())) {
                field.onChange(fecha.getTime())
                onChange({
                  ...data,
                  estadoFechasExpediente: {
                    ...data.estadoFechasExpediente,
                    fechaLimiteCorreccion: fecha.getTime(),
                  },
                } as DatosExpediente)
              }
            }
          }}
        />
      </FormControl>
      <FormMessage />
    </FormItem>
  )}
/>

              <FormField
                control={form.control}
                name='estadoFechasExpediente.fechaProximaInspeccion'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className='sm:hidden'>
                      F. próxima inspección
                    </FormLabel>
                    <FormLabel className='hidden sm:block'>
                      Fecha de próxima inspección
                    </FormLabel>
                    <FormControl>
                      <Input
                        type='date'
                        {...field}
                        value={field.value ? formatDate(field.value) : ''}
                        readOnly={!isEditing}
                        onChange={(e) => {
                          const value = e.target.value
                          field.onChange(formatDate(value))
                          onChange({
                            ...data,
                            estadoFechasExpediente: {
                              ...data.estadoFechasExpediente,
                              fechaProximaInspeccion: new Date(value).getTime(),
                            },
                          } as DatosExpediente)
                        }}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name='estadoFechasExpediente.fechaRenovacion'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className='sm:hidden'>
                      F. de renovación
                    </FormLabel>
                    <FormLabel className='hidden sm:block'>
                      Fecha de renovación
                    </FormLabel>
                    <FormControl>
                      <Input
                        type='date'
                        {...field}
                        value={field.value ? formatDate(field.value) : ''}
                        readOnly={!isEditing}
                        onChange={(e) => {
                          const value = e.target.value
                          field.onChange(formatDate(value))
                          onChange({
                            ...data,
                            estadoFechasExpediente: {
                              ...data.estadoFechasExpediente,
                              fechaRenovacion: new Date(value).getTime(),
                            },
                          } as DatosExpediente)
                        }}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Sesiones de trabajo manuales</CardTitle>
          </CardHeader>
          <CardContent className='grid gap-6'>
            <div className='grid grid-cols-2 gap-4'>
              <FormField
		  control={form.control}
		  name='sesionesTrabajoManuales.fechaInicio'
		  render={({ field }) => (
		    <FormItem>
		      <FormLabel>Inicio</FormLabel>
		      <FormControl>
			<Input
			  type='datetime-local'
			  {...field}
			  value={field.value ? formatDateTime(field.value) : ''}
			  readOnly={!isCreating}                 
			  disabled={!isCreating}                 // evita el datepicker en móviles
			  onFocus={(e) => {
			    if (!isCreating) {
			      ;(e.target as HTMLInputElement).blur()
			      e.preventDefault()
			    }
			  }}
			  onChange={(e) => {
			    const value = e.target.value
			    field.onChange(formatDateTime(value))
			    onChange({
			      ...data,
			      sesionesTrabajoManuales: {
				...data.sesionesTrabajoManuales,
				fechaInicio: new Date(value).getTime(),
			      },
			    } as DatosExpediente)
			  }}
			/>
		      </FormControl>
		      <FormMessage />
		    </FormItem>
		  )}
		/>
              <FormField
		  control={form.control}
		  name='sesionesTrabajoManuales.fechaFinal'
		  render={({ field }) => (
		    <FormItem>
		      <FormLabel>Fin</FormLabel>
		      <FormControl>
			<Input
			  type='datetime-local'
			  {...field}
			  value={field.value ? formatDateTime(field.value) : ''}
			  readOnly={!isCreating}
			  disabled={!isCreating}
			  onFocus={(e) => {
			    if (!isCreating) {
			      ;(e.target as HTMLInputElement).blur()
			      e.preventDefault()
			    }
			  }}
			  onChange={(e) => {
			    const value = e.target.value
			    field.onChange(formatDateTime(value))
			    onChange({
			      ...data,
			      sesionesTrabajoManuales: {
				...data.sesionesTrabajoManuales,
				fechaFinal: new Date(value).getTime(),
			      },
			    } as DatosExpediente)
			  }}
			/>
		      </FormControl>
		      <FormMessage />
		    </FormItem>
		  )}
		/>
            </div>
            <div className='grid grid-cols-2 gap-4'>
              <FormField
                control={form.control}
                name='sesionesTrabajoManuales.direccionInicio'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Dir. inicio</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        value={field.value?.toUpperCase() ?? ''}
                        readOnly={!isEditing}
                        className='text-center'
                        onChange={(e) => {
                          const value = e.target.value.toUpperCase()
                          field.onChange(value)
                          onChange({
                            ...data,
                            sesionesTrabajoManuales: {
                              ...data.sesionesTrabajoManuales,
                              direccionInicio: value,
                            },
                          } as DatosExpediente)
                        }}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name='sesionesTrabajoManuales.direccionFinal'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Dir. fin</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        value={field.value?.toUpperCase() ?? ''}
                        readOnly={!isEditing}
                        className='text-center'
                        onChange={(e) => {
                          const value = e.target.value.toUpperCase()
                          field.onChange(value)
                          onChange({
                            ...data,
                            sesionesTrabajoManuales: {
                              ...data.sesionesTrabajoManuales,
                              direccionFinal: value,
                            },
                          } as DatosExpediente)
                        }}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <div className='flex items-center gap-4 align-middle text-base'>
              <Clock size={20} />
              {typeof tiempo === 'number'
                ? `${Math.floor(tiempo / 60)
                    .toString()
                    .padStart(2, '0')}:${(tiempo % 60)
                    .toString()
                    .padStart(2, '0')}`
                : '00:00'}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Observaciones</CardTitle>
          </CardHeader>
          <CardContent className='grid gap-6'>
            <FormField
              control={form.control}
              name='observaciones'
              render={({ field }) => (
                <FormItem>
                  <FormControl>
                    <Textarea
                      {...field}
                      value={field.value?.toUpperCase() ?? ''}
                      placeholder='Escriba aquí sus observaciones...'
                      className='min-h-[200px]'
                      readOnly={!isEditing}
                      onChange={(e) => {
                        const value = e.target.value.toUpperCase()
                        field.onChange(value)
                        onChange({
                          ...data,
                          observaciones: value,
                        } as DatosExpediente)
                      }}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </CardContent>
        </Card>
        <Button type='submit' className='w-full' disabled={isLoading}>
          {isLoading ? <Loader2 className='animate-spin' /> : 'Guardar'}
        </Button>
      </form>
      <Toaster />
    </Form>
  )
}
