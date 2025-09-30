import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { createInstalacion, putInstalacionById } from '@/data/instalaciones'
import { CheckCircle2, Loader2 } from 'lucide-react'
import { toast } from '@/hooks/use-toast'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Toaster } from '@/components/ui/toaster'
import { identificacionEquiposMedidaUtilizados } from '@/features/expedientes/components/formularios/data/identificacion-equipos-medida-utilizados'
import { medidasSeguridad } from '@/features/expedientes/components/formularios/data/medidas-seguridad'
import {
  ResultadoMedidaRealizada,
  resultadoMedidasRealizadasAscensoresLentos,
  resultadoMedidasRealizadasAscensoresRapidos,
} from '@/features/expedientes/components/formularios/data/resultado-medidas-realizadas'
import {
  Instalacion,
  instalacionDefaultValues,
  instalacionSchema,
} from '@/features/expedientes/components/formularios/schemas/instalacion/Instalacion'
import { ascensorConMarcadoCE } from './data/ascensor-con-marcado-CE'
import { caracteristicasTecnicasCuartoMaquinasNo } from './data/caracteristicas-tecnicas-cuarto-maquinas-no'
import {
  legislacionDeAplicacionAscensoresLentos,
  legislacionDeAplicacionAscensoresRapidos,
} from './data/legislacion-de-aplicacion'
import { resultadoInspeccionDesfavorableDetalle } from './data/resultado-inspeccion-desfaforable-detalle'
import { resultadoInspeccionFavorableDetalle } from './data/resultado-inspeccion-favorable-detalle'


export function FormularioInstalacion({
  isEditing,
  isCreating,
  data,
  expedienteId,
  tipoAscensor,
  onChange,
}: {
  isEditing: boolean
  isCreating: boolean
  data: Instalacion
  expedienteId: string | undefined
  tipoAscensor: string | undefined
  onChange: (data: Instalacion) => void
}) {
  const [resultadoMedidasRealizadas, setResultadoMedidasRealizadas] = useState<
    ResultadoMedidaRealizada[]
  >([])
  const [legislacionDeAplicacion, setLegislacionDeAplicacion] = useState<
    string[]
  >([])
  const [resultadoInspeccion, setResultadoInspeccion] = useState<
    boolean | undefined
  >(undefined)
  const [isLoading, setIsLoading] = useState(false)
  const [showMedidas, setShowMedidas] = useState(
    data.medidasMinimas?.adjuntarAnexo ?? false
  )

  const bloqueado = !isEditing
  
  const form = useForm<Instalacion>({
    resolver: zodResolver(instalacionSchema),
    defaultValues: instalacionDefaultValues,
  })

  useEffect(() => {
    if (data) {
      form.reset({
        ...data,
      })
      setResultadoInspeccion(
        data.resultadoInspeccion.resultadoInspeccion === 'favorable'
          ? true
          : data.resultadoInspeccion.resultadoInspeccion === 'desfavorable'
            ? false
            : undefined
      )
      setResultadoMedidasRealizadas(
        tipoAscensor === 'lenta'
          ? resultadoMedidasRealizadasAscensoresLentos
          : resultadoMedidasRealizadasAscensoresRapidos
      )
      setLegislacionDeAplicacion(
        tipoAscensor === 'lenta'
          ? legislacionDeAplicacionAscensoresLentos
          : legislacionDeAplicacionAscensoresRapidos
      )
    }
  }, [data, form, tipoAscensor])

  async function onSubmit(data: Instalacion) {
  setIsLoading(true)
  try {
    let response
    if (isCreating) {
      if (data.id) response = putInstalacionById(data.id, data)
      else {
        response = await createInstalacion(data, expedienteId)
        onChange({
          ...data,
          id: response.data.id,
        } as Instalacion)
      }
    } else if (!isCreating && isEditing)
      response = await putInstalacionById(data.id, data)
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
        className: 'bg-white border border-gray-100 shadow-lg w-fit mx-auto',
        duration: 3000,
      })
    }
  } catch (error) {
    toast({
      variant: 'destructive',
      title: 'Error',
      description: 'Ha ocurrido un error al enviar los datos.',
      className: 'border border-red-800 shadow-lg w-fit mx-auto',
      duration: 3000,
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
      className: 'border border-red-800 shadow-lg w-fit mx-auto',
      duration: 3000,
    })
  }
  
  
  function formatDate(value: number | string | undefined): string {
  if (!value) return ''
  if (typeof value === 'number') {
    const date = new Date(value)
    return date.toISOString().split('T')[0]
  }
  // si ya es string yyyy-mm-dd
  return value
}


  return (
  <Form {...form}>
    <form
      className="w-full space-y-6 pt-8"
      onSubmit={(e) => {
        e.preventDefault() // evitamos el submit automático
        form.handleSubmit(onSubmit, onError)()
      }}
  >


        <Card>
          <CardHeader>
            <CardTitle>Datos de la Instalación</CardTitle>
          </CardHeader>
          <CardContent className='grid grid-cols-2 gap-6 items-center'>

            <FormField
              control={form.control}
              name='raeInstalacion'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>RAE Nº Instalación</FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      placeholder='6763'
                      value={field.value ?? ''}
                      readOnly={bloqueado}
                      className='text-center'
                      onChange={(e) => {
                        const value = e.target.value
                        field.onChange(value)
                        onChange({
                          ...data,
                          raeInstalacion: value,
                        } as Instalacion)
                      }}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name='numExpediente'
              render={({ field }) => (
                <FormItem>
                  <FormLabel className='hidden sm:inline'>
                    Nº Expediente/Referencia
                  </FormLabel>
                  <FormLabel className='sm:hidden'>Nº Exp/Ref</FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      placeholder='23-090120025-017'
                      value={field.value ?? ''}
                      readOnly={bloqueado}
                      className='text-center'
                      onChange={(e) => {
                        const value = e.target.value
                        field.onChange(value)
                        onChange({
                          ...data,
                          numExpediente: value,
                        } as Instalacion)
                      }}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name='tipoInspeccion'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Tipo Inspección</FormLabel>
                  <Select
                    onValueChange={(value) => {
                      field.onChange(value)
                      onChange({
                        ...data,
                        tipoInspeccion: value,
                      } as Instalacion)
                    }}
                    value={field.value}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder='Seleccionar tipo' />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value='inicial'>Inicial</SelectItem>
                      <SelectItem value='periodica'>Periódica</SelectItem>
                      <SelectItem value='accidente'>Accidente</SelectItem>
                      <SelectItem value='otros'>Otros</SelectItem>
                    </SelectContent>
                  </Select>
                </FormItem>
              )}
            />
            <FormField
  control={form.control}
  name='fechaInspeccion'
  render={({ field }) => (
    <FormItem>
      <FormLabel className='hidden sm:block'>Fecha Inspección</FormLabel>
      <FormLabel className='sm:hidden'>F. Inspección</FormLabel>
      <FormControl>
        <Input
  type='date'
  className='h-[42px] px-3 text-sm text-center'
  {...field}
  value={formatDate(field.value)}
  readOnly={bloqueado}
  onChange={(e) => {
    const value = e.target.value
    field.onChange(value)
    onChange({
      ...data,
      fechaInspeccion: value,
    } as Instalacion)
  }}
/>


      </FormControl>
      <FormMessage />
    </FormItem>
  )}
/>



          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Características del Ascensor</CardTitle>
          </CardHeader>
          <CardContent className='grid gap-6'>
            <FormField
              control={form.control}
              name='ascensor.titular'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Titular</FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      placeholder='Empresa titular'
                      value={field.value?.toUpperCase() ?? ''}
                      readOnly={bloqueado}
                      className='text-center'
                      onChange={(e) => {
                        const value = e.target.value.toUpperCase()
                        field.onChange(value)
                        onChange({
                          ...data,
                          ascensor: {
                            ...data.ascensor,
                            titular: value,
                          },
                        } as Instalacion)
                      }}
                    />
                  </FormControl>
                </FormItem>
              )}
            />

            <div className='grid grid-cols-2 gap-4'>
              <FormField
                control={form.control}
                name='ascensor.emplazamiento'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Emplazamiento</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        placeholder='Calle falsa'
                        value={field.value?.toUpperCase() ?? ''}
                        readOnly={bloqueado}
                        className='text-center'
                        onChange={(e) => {
                          const value = e.target.value.toUpperCase()
                          field.onChange(value)
                          onChange({
                            ...data,
                            ascensor: {
                              ...data.ascensor,
                              emplazamiento: value,
                            },
                          } as Instalacion)
                        }}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name='ascensor.poblacion'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Población</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        placeholder='Peal'
                        value={field.value?.toUpperCase() ?? ''}
                        readOnly={bloqueado}
                        className='text-center'
                        onChange={(e) => {
                          const value = e.target.value.toUpperCase()
                          field.onChange(value)
                          onChange({
                            ...data,
                            ascensor: {
                              ...data.ascensor,
                              poblacion: value,
                            },
                          } as Instalacion)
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
                name='ascensor.tipoEdificio'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Tipo Edificio</FormLabel>
                    <Select
                      disabled={!isEditing}
                      onValueChange={(value) => {
                        field.onChange(value)
                        onChange({
                          ...data,
                          ascensor: {
                            ...data.ascensor,
                            tipoEdificio: value,
                          },
                        } as Instalacion)
                      }}
                      value={field.value}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder='Seleccionar tipo' />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value='industrial'>Industrial</SelectItem>
                        <SelectItem value='publico'>Público</SelectItem>
                        <SelectItem value='menos_20_viviendas'>
                          {'≤20 viviendas'}
                        </SelectItem>
                        <SelectItem value='mas_20_viviendas'>
                          {'>20 viviendas'}
                        </SelectItem>
                        <SelectItem value='otros'>Otros</SelectItem>
                      </SelectContent>
                    </Select>
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name='ascensor.marcaFabricante'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Marca o Fabricante</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        placeholder='Marca 1'
                        value={field.value?.toUpperCase() ?? ''}
                        readOnly={bloqueado}
                        className='text-center'
                        onChange={(e) => {
                          const value = e.target.value.toUpperCase()
                          field.onChange(value)
                          onChange({
                            ...data,
                            ascensor: {
                              ...data.ascensor,
                              marcaFabricante: value,
                            },
                          } as Instalacion)
                        }}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <FormField
              control={form.control}
              name='ascensor.empresaInstaladora'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Empresa instaladora</FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      placeholder='Calle falsa'
                      value={field.value?.toUpperCase() ?? ''}
                      readOnly={bloqueado}
                      className='text-center'
                      onChange={(e) => {
                        const value = e.target.value.toUpperCase()
                        field.onChange(value)
                        onChange({
                          ...data,
                          ascensor: {
                            ...data.ascensor,
                            empresaInstaladora: value,
                          },
                        } as Instalacion)
                      }}
                    />
                  </FormControl>
                </FormItem>
              )}
            />
            <div className='grid grid-cols-2 gap-4'>
              <FormField
                control={form.control}
                name='ascensor.empresaConservadora'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Empresa conservadora</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        placeholder='Empresa conservadora'
                        value={field.value?.toUpperCase() ?? ''}
                        readOnly={bloqueado}
                        className='text-center'
                        onChange={(e) => {
                          const value = e.target.value.toUpperCase()
                          field.onChange(value)
                          onChange({
                            ...data,
                            ascensor: {
                              ...data.ascensor,
                              empresaConservadora: value,
                            },
                          } as Instalacion)
                        }}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name='ascensor.cifConservadora'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>CIF</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        placeholder='12345678A'
                        value={field.value ?? ''}
                        readOnly={bloqueado}
                        className='text-center'
                        onChange={(e) => {
                          const value = e.target.value
                          field.onChange(value)
                          onChange({
                            ...data,
                            ascensor: {
                              ...data.ascensor,
                              cifConservadora: value,
                            },
                          } as Instalacion)
                        }}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <FormField
              control={form.control}
              name='ascensor.fechaPuestaServicio'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Fecha puesta en servicio</FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      placeholder='2025-01-01'
                      value={field.value ?? ''}
                      readOnly={bloqueado}
                      className='text-center'
                      onChange={(e) => {
                        const value = e.target.value
                        field.onChange(value)
                        onChange({
                          ...data,
                          ascensor: {
                            ...data.ascensor,
                            fechaPuestaServicio: value,
                          },
                        } as Instalacion)
                      }}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className='grid grid-cols-1 gap-4'>
              <FormField
                control={form.control}
                name='ascensor.legislacion'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Legislación/normativa de aplicación</FormLabel>
                    <div className='flex items-center space-x-4'>
                      {legislacionDeAplicacion.map((option) => (
                        <div
                          key={option}
                          className='flex items-center space-x-2'
                        >
                          <FormControl>
                            <Checkbox
                              checked={field.value === option}
                              onCheckedChange={(checked) => {
                                if (checked) {
                                  field.onChange(option)
                                  onChange({
                                    ...data,
                                    ascensor: {
                                      ...data.ascensor,
                                      legislacion: option,
                                    },
                                  } as Instalacion)
                                }
                              }}
                              disabled={!isEditing}
                            />
                          </FormControl>
                          <FormLabel className='font-normal'>
                            {option}
                          </FormLabel>
                        </div>
                      ))}
                    </div>
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name='ascensor.normativaAplicacion'
                render={({ field }) => (
                  <FormItem>
                    <div className='flex items-center space-x-4'>
                      <h1 className='text-sm'>
                        Ascensor con marcado CE diseñado conforme a:
                      </h1>
                      {ascensorConMarcadoCE.map((option) => (
                        <div
                          key={option.id}
                          className='flex items-center space-x-2'
                        >
                          <FormControl>
                            <Checkbox
  checked={field.value === option.id}
  onCheckedChange={(checked) => {
    const newValue = checked && field.value !== option.id ? option.id : ''

    field.onChange(newValue)

    onChange({
      ...data,
      ascensor: {
        ...data.ascensor,
        normativaAplicacion: newValue,
        normaArmonizada:
          newValue === 'normas_armonizada'
            ? data.ascensor.normaArmonizada
            : '',
      },
    } as Instalacion)
  }}
  disabled={!isEditing}
/>

                          </FormControl>
                          <FormLabel className='font-normal'>
                            {option.label}
                          </FormLabel>
                          {option.id === 'normas_armonizada' &&
                            field.value === 'normas_armonizada' && (
                              <Input
                                className='ml-2'
                                placeholder='Indique la norma armonizada'
                                value={
                                  data.ascensor?.normaArmonizada.toUpperCase() ||
                                  ''
                                }
                                readOnly={bloqueado}
                                onChange={(e) => {
                                  const value = e.target.value.toUpperCase()
                                  onChange({
                                    ...data,
                                    ascensor: {
                                      ...data.ascensor,
                                      normaArmonizada: value,
                                    },
                                  } as Instalacion)
                                }}
                              />
                            )}
                        </div>
                      ))}
                    </div>
                  </FormItem>
                )}
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Características Técnicas</CardTitle>
          </CardHeader>
          <CardContent className='grid gap-6'>
            <FormField
              control={form.control}
              name='caracteristicasTecnicas.accionamiento'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Acondicionamiento</FormLabel>
                  <Select
                    disabled={!isEditing}
                    onValueChange={(value) => {
                      field.onChange(value)
                      onChange({
                        ...data,
                        caracteristicasTecnicas: {
                          ...data.caracteristicasTecnicas,
                          accionamiento: value,
                        },
                      } as Instalacion)
                    }}
                    value={field.value}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder='Seleccionar tipo' />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value='electrico'>Eléctrico (AE)</SelectItem>
                      <SelectItem value='hidraulico'>
                        Hidráulico (AH)
                      </SelectItem>
                      <SelectItem value='otros'>Otros</SelectItem>
                    </SelectContent>
                  </Select>
                </FormItem>
              )}
            />
            <div className='grid grid-cols-1 gap-4'>
              {/* Aqui aquizas hacer un select de Si o No, y si hace click en No, 
              que salga la opcion para elegir las opciones de Con maquina en... */}
              <FormField
                control={form.control}
                name='caracteristicasTecnicas.cuartoMaquinas'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Cuarto de máquinas</FormLabel>
                    <div className='items-left flex flex-col space-y-4'>
                      {[
                        { id: 'si', label: 'Sí' },
                        {
                          id: 'no',
                          label: 'No',
                        },
                      ].map((option) => (
                        <div
                          key={option.id}
                          className='flex items-center space-x-2'
                        >
                          <FormControl>
                            <Checkbox
                              checked={field.value === option.id}
                              onCheckedChange={(checked) => {
                                if (checked) {
                                  field.onChange(option.id)
                                  onChange({
                                    ...data,
                                    caracteristicasTecnicas: {
                                      ...data.caracteristicasTecnicas,
                                      cuartoMaquinas: option.id,
                                    },
                                  } as Instalacion)
                                }
                              }}
                              disabled={!isEditing}
                            />
                          </FormControl>
                          <FormLabel className='font-normal'>
                            {option.label}
                          </FormLabel>
                        </div>
                      ))}
                    </div>
                  </FormItem>
                )}
              />
            </div>
            <div className='grid grid-cols-1 gap-4'>
              <FormField
                control={form.control}
                name='caracteristicasTecnicas.cuartoMaquinasNo'
                render={({ field }) => (
                  <FormItem>
                    <div className='items-left flex space-x-4'>
                      {caracteristicasTecnicasCuartoMaquinasNo.map((option) => (
                        <div
                          key={option.id}
                          className='flex items-center space-x-2'
                        >
                          <FormControl>
                            <Checkbox
  checked={field.value === option.id}
  onCheckedChange={(checked) => {
    const newValue = checked ? option.id : undefined

    field.onChange(newValue)

    onChange({
      ...data,
      caracteristicasTecnicas: {
        ...data.caracteristicasTecnicas,
        cuartoMaquinasNo: newValue,
      },
    } as Instalacion)
  }}
  disabled={!isEditing}
/>

                          </FormControl>
                          <FormLabel className='font-normal'>
                            {option.label}
                          </FormLabel>
                        </div>
                      ))}
                    </div>
                  </FormItem>
                )}
              />
            </div>
            <div className='grid grid-cols-2 gap-4'>
              <FormField
                control={form.control}
                name='caracteristicasTecnicas.cuartoPoleas'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Cuarto de poleas</FormLabel>
                    <Select
                      disabled={!isEditing}
                      onValueChange={(value) => {
                        field.onChange(value)
                        onChange({
                          ...data,
                          caracteristicasTecnicas: {
                            ...data.caracteristicasTecnicas,
                            cuartoPoleas: value,
                          },
                        } as Instalacion)
                      }}
                      value={field.value}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder='Seleccionar tipo' />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value='si'>Sí</SelectItem>
                        <SelectItem value='no'>No</SelectItem>
                      </SelectContent>
                    </Select>
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name='caracteristicasTecnicas.recinto'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Recinto</FormLabel>
                    <Select
                      disabled={!isEditing}
                      onValueChange={(value) => {
                        field.onChange(value)
                        onChange({
                          ...data,
                          caracteristicasTecnicas: {
                            ...data.caracteristicasTecnicas,
                            recinto: value,
                          },
                        } as Instalacion)
                      }}
                      value={field.value}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder='Seleccionar tipo' />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value='abierto'>Abierto</SelectItem>
                        <SelectItem value='cerrado'>Cerrado</SelectItem>
                      </SelectContent>
                    </Select>
                  </FormItem>
                )}
              />
            </div>

            <div className='grid grid-cols-4 gap-4'>
              <FormField
                control={form.control}
                name='caracteristicasTecnicas.numPersonas'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nº Personas</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        placeholder='2'
                        value={field.value ?? ''}
                        readOnly={bloqueado}
                        className='text-center'
                        onChange={(e) => {
                          const value = e.target.value
                          if (/^\d*$/.test(value)) {
                            field.onChange(value)
                            onChange({
                              ...data,
                              caracteristicasTecnicas: {
                                ...data.caracteristicasTecnicas,
                                numPersonas: Number(value),
                              },
                            } as Instalacion)
                          } else {
                            field.onChange(value)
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
                name='caracteristicasTecnicas.cargaNominal'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>C. nominal (kg)</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        placeholder='200 kg'
                        value={field.value ?? ''}
                        readOnly={bloqueado}
                        className='text-center'
                        onChange={(e) => {
                          const value = e.target.value
                          if (/^\d*$/.test(value)) {
                            field.onChange(value)
                            onChange({
                              ...data,
                              caracteristicasTecnicas: {
                                ...data.caracteristicasTecnicas,
                                cargaNominal: Number(value),
                              },
                            } as Instalacion)
                          } else {
                            field.onChange(value)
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
                name='caracteristicasTecnicas.numParadas'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nº paradas</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        placeholder='5'
                        value={field.value ?? ''}
                        readOnly={bloqueado}
                        className='text-center'
                        onChange={(e) => {
                          const value = e.target.value
                          if (/^\d*$/.test(value)) {
                            field.onChange(value)
                            onChange({
                              ...data,
                              caracteristicasTecnicas: {
                                ...data.caracteristicasTecnicas,
                                numParadas: Number(value),
                              },
                            } as Instalacion)
                          } else {
                            field.onChange(value)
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
                name='caracteristicasTecnicas.recorrido'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Recorrido (m)</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        placeholder='60 m'
                        value={field.value ?? ''}
                        readOnly={bloqueado}
                        className='text-center'
                        onChange={(e) => {
                          const value = e.target.value
                          if (/^\d*$/.test(value)) {
                            field.onChange(value)
                            onChange({
                              ...data,
                              caracteristicasTecnicas: {
                                ...data.caracteristicasTecnicas,
                                recorrido: Number(value),
                              },
                            } as Instalacion)
                          } else {
                            field.onChange(value)
                          }
                        }}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <div className='grid grid-cols-1 gap-4 sm:grid-cols-2'>
              <FormField
                control={form.control}
                name='caracteristicasTecnicas.velocidadNominal'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Velocidad nominal (m/s)</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        placeholder='20 m/s'
                        value={field.value ?? ''}
                        readOnly={bloqueado}
                        className='text-center'
                        onChange={(e) => {
                          const value = e.target.value
                          if (/^\d*$/.test(value)) {
                            field.onChange(value)
                            onChange({
                              ...data,
                              caracteristicasTecnicas: {
                                ...data.caracteristicasTecnicas,
                                velocidadNominal: Number(value),
                              },
                            } as Instalacion)
                          } else {
                            field.onChange(value)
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
                name='caracteristicasTecnicas.cables'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      Cables (número y diámetro) / Cadenas/Cintas/otros
                    </FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        placeholder='20x20'
                        value={field.value ?? ''}
                        readOnly={bloqueado}
                        className='text-center'
                        onChange={(e) => {
                          const value = e.target.value
                          field.onChange(value)
                          onChange({
                            ...data,
                            caracteristicasTecnicas: {
                              ...data.caracteristicasTecnicas,
                              cables: value,
                            },
                          } as Instalacion)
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
                name='caracteristicasTecnicas.tipoPuertasCabina'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Tipo de puertas cabina</FormLabel>
                    <Select
                      disabled={!isEditing}
                      onValueChange={(value) => {
                        field.onChange(value)
                        onChange({
                          ...data,
                          caracteristicasTecnicas: {
                            ...data.caracteristicasTecnicas,
                            tipoPuertasCabina: value,
                          },
                        } as Instalacion)
                      }}
                      value={field.value}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder='Seleccionar tipo' />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value='manual'>Manual </SelectItem>
                        <SelectItem value='automatica'>Automática</SelectItem>
                        <SelectItem value='sin_puertas_de_cabina'>
                          Sin puertas de cabina
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name='caracteristicasTecnicas.tipoPuertasPiso'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Tipo de puertas de piso</FormLabel>
                    <Select
                      disabled={!isEditing}
                      onValueChange={(value) => {
                        field.onChange(value)
                        onChange({
                          ...data,
                          caracteristicasTecnicas: {
                            ...data.caracteristicasTecnicas,
                            tipoPuertasPiso: value,
                          },
                        } as Instalacion)
                      }}
                      value={field.value}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder='Seleccionar tipo' />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value='manual'>Manual</SelectItem>
                        <SelectItem value='semiautomatica'>
                          Semiautomática
                        </SelectItem>
                        <SelectItem value='automatica'>Automática</SelectItem>
                      </SelectContent>
                    </Select>
                  </FormItem>
                )}
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Inspección Anterior</CardTitle>
          </CardHeader>
          <CardContent className='grid gap-6'>
            <div className='grid grid-cols-2 gap-4 sm:grid-cols-3'>
              <FormField
                control={form.control}
                name='inspeccionAnterior.numCertificado'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Certificado nº:</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        placeholder='20x20'
                        value={field.value ?? ''}
                        readOnly={bloqueado}
                        className='text-center'
                        onChange={(e) => {
                          const value = e.target.value
                          field.onChange(value)
                          onChange({
                            ...data,
                            inspeccionAnterior: {
                              ...data.inspeccionAnterior,
                              numCertificado: value,
                            },
                          } as Instalacion)
                        }}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name='inspeccionAnterior.aportado'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Aportado</FormLabel>
                    <Select
                      disabled={!isEditing}
                      onValueChange={(value) => {
                        field.onChange(value)
                        onChange({
                          ...data,
                          inspeccionAnterior: {
                            ...data.inspeccionAnterior,
                            aportado: value,
                          },
                        } as Instalacion)
                      }}
                      value={field.value}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder='Seleccionar tipo' />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value='si'>Sí</SelectItem>
                        <SelectItem value='no'>No</SelectItem>
                        <SelectItem value='na'>N.A.</SelectItem>
                      </SelectContent>
                    </Select>
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name='inspeccionAnterior.fechaInspeccionAnterior'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Fecha insp. Anterior</FormLabel>
                    <FormControl>
                      <Input
                        type='date'
                        {...field}
                        readOnly={bloqueado}
                        className='text-center'
                        onChange={(e) => {
                          const value = e.target.value
                          field.onChange(value)
                          onChange({
                            ...data,
                            inspeccionAnterior: {
                              ...data.inspeccionAnterior,
                              fechaInspeccionAnterior: value,
                            },
                          } as Instalacion)
                        }}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <div className='grid grid-cols-1 gap-4 sm:grid-cols-2'>
              <FormField
                control={form.control}
                name='inspeccionAnterior.existenciaDefectosLeves'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      Existencia defectos leves inspección anterior:
                    </FormLabel>
                    <Select
                      disabled={!isEditing}
                      onValueChange={(value) => {
                        field.onChange(value)
                        onChange({
                          ...data,
                          inspeccionAnterior: {
                            ...data.inspeccionAnterior,
                            existenciaDefectosLeves: value,
                          },
                        } as Instalacion)
                      }}
                      value={field.value}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder='Seleccionar tipo' />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value='si'>Sí</SelectItem>
                        <SelectItem value='no'>No</SelectItem>
                      </SelectContent>
                    </Select>
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name='inspeccionAnterior.especificarDefectosLeves'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Especificar:</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        placeholder='20x20'
                        value={field.value ?? ''}
                        readOnly={bloqueado}
                        className='text-center'
                        onChange={(e) => {
                          const value = e.target.value
                          field.onChange(value)
                          onChange({
                            ...data,
                            inspeccionAnterior: {
                              ...data.inspeccionAnterior,
                              especificarDefectosLeves: value,
                            },
                          } as Instalacion)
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
            <CardTitle>Resultados de Medidas Realizadas</CardTitle>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <div className='rounded-md border'>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Concepto</TableHead>
                      <TableHead className='w-[200px]'>Medidas</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {resultadoMedidasRealizadas &&
                      resultadoMedidasRealizadas.map((measurement) => {
                        const resultados =
                          typeof data.resultadosMedidasRealizadas ===
                            'object' &&
                          data.resultadosMedidasRealizadas !== null
                            ? data.resultadosMedidasRealizadas
                            : {}
                        const formField =
                          measurement.value.split('.').pop() || ''
                        return (
                          <TableRow
                            key={measurement.label}
                            className='text-left'
                          >
                            <TableCell>{measurement.label}</TableCell>
                            <TableCell>
                              <FormField
                                control={form.control}
                                name={measurement.value as keyof Instalacion}
                                render={({ field }) => (
                                  <FormItem>
                                    <FormControl>
                                      <div className='flex items-center gap-2'>
                                        <Input
                                          {...field}
                                          placeholder='100'
                                          value={String(
                                            (
                                              resultados as Record<
                                                string,
                                                unknown
                                              >
                                            )[formField] ?? ''
                                          )}
                                          readOnly={!isEditing}
                                          className='text-center'
                                          onChange={(e) => {
                                            const value =
                                              e.target.value.toUpperCase()
                                            field.onChange(value)
                                            onChange({
                                              ...data,
                                              resultadosMedidasRealizadas: {
                                                ...resultados,
                                                [formField]: value,
                                              },
                                            } as Instalacion)
                                          }}
                                        />
                                        <span className='min-w-15'>
                                          {measurement.unit}
                                        </span>
                                      </div>
                                    </FormControl>
                                  </FormItem>
                                )}
                              />
                            </TableCell>
                          </TableRow>
                        )
                      })}
                  </TableBody>
                </Table>
              </div>
            </Form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Identificación Equipos de Medida Utilizados</CardTitle>
          </CardHeader>
          <CardContent className='p-4'>
            <Form {...form}>
              <div className='grid grid-cols-1 rounded-md border sm:grid-cols-2'>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className='w-[200px]'>Denominación</TableHead>
                      <TableHead>Código</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {identificacionEquiposMedidaUtilizados
                      .slice(
                        0,
                        Math.ceil(
                          identificacionEquiposMedidaUtilizados.length / 2
                        )
                      )
                      .map((measurement) => (
                        <TableRow key={measurement.label} className='text-left'>
                          <TableCell className='font-medium'>
                            {measurement.label}
                          </TableCell>
                          <TableCell>
                            <FormField
                              control={form.control}
                              name={measurement.value as keyof Instalacion}
                              render={({ field }) => (
                                <FormItem>
                                  <FormControl>
                                    <div className='flex max-w-[400px] items-center gap-2'>
                                      <Input
                                        {...field}
                                        placeholder='100'
                                        value={
                                          typeof field.value === 'string'
                                            ? field.value.toUpperCase()
                                            : String(field.value ?? '')
                                        }
                                        readOnly={bloqueado}
                                        className='text-center'
                                        onChange={(e) => {
                                          const value =
                                            e.target.value.toUpperCase()
                                          field.onChange(value)
                                          onChange({
                                            ...data,
                                            identificacionEquiposMedidaUtilizados:
                                              {
                                                ...data.identificacionEquiposMedidaUtilizados,
                                                [measurement.value
                                                  .split('.')
                                                  .pop() || '']: value,
                                              },
                                          } as Instalacion)
                                        }}
                                      />
                                    </div>
                                  </FormControl>
                                </FormItem>
                              )}
                            />
                          </TableCell>
                        </TableRow>
                      ))}
                  </TableBody>
                </Table>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className='w-[200px]'>Denominación</TableHead>
                      <TableHead>Código</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {identificacionEquiposMedidaUtilizados
                      .slice(
                        Math.ceil(
                          identificacionEquiposMedidaUtilizados.length / 2
                        )
                      )
                      .map((measurement) => (
                        <TableRow key={measurement.label} className='text-left'>
                          <TableCell className='font-medium'>
                            {measurement.label}
                          </TableCell>

                          <TableCell>
                            <FormField
                              control={form.control}
                              name={measurement.value as keyof Instalacion}
                              render={({ field }) => (
                                <FormItem>
                                  <FormControl>
                                    <div className='flex max-w-[400px] items-center gap-2'>
                                      <Input
                                        {...field}
                                        placeholder='100'
                                        value={String(field.value)}
                                        readOnly={bloqueado}
                                        className='text-center'
                                        onChange={(e) => {
                                          const value = e.target.value
                                          field.onChange(value)
                                          onChange({
                                            ...data,
                                            identificacionEquiposMedidaUtilizados:
                                              {
                                                ...data.identificacionEquiposMedidaUtilizados,
                                                [measurement.value
                                                  .split('.')
                                                  .pop() || '']: value,
                                              },
                                          } as Instalacion)
                                        }}
                                      />
                                    </div>
                                  </FormControl>
                                </FormItem>
                              )}
                            />
                          </TableCell>
                        </TableRow>
                      ))}
                  </TableBody>
                </Table>
              </div>
            </Form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Resultado Inspección</CardTitle>
          </CardHeader>
          <CardContent>
            <div className='grid grid-cols-1 items-center gap-8 sm:grid-cols-2'>
              <FormField
                control={form.control}
                name='resultadoInspeccion.resultadoInspeccion'
                render={({ field }) => (
                  <FormItem>
                    <Select
                      value={field.value}
                      onValueChange={(value) => {
                        if (!value) return
                        field.onChange(value)
                        onChange({
                          ...data,
                          resultadoInspeccion: {
                            ...data.resultadoInspeccion,
                            resultadoInspeccion: value,
                          },
                        } as Instalacion)
                        if (value === 'favorable') setResultadoInspeccion(true)
                        else if (value === 'desfavorable')
                          setResultadoInspeccion(false)
                      }}
                      disabled={!isEditing}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder='Seleccionar tipo' />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value='favorable'>Favorable</SelectItem>
                        <SelectItem value='desfavorable'>
                          Desfavorable
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </FormItem>
                )}
              />
              {resultadoInspeccion === true ? (
                <FormField
                  control={form.control}
                  name='resultadoInspeccion.favorableDetalle'
                  render={({ field }) => (
                    <FormItem>
                      <div className='items-left flex space-x-4'>
                        {resultadoInspeccionFavorableDetalle.map((option) => (
                          <div
                            key={option.id}
                            className='flex items-center space-x-2'
                          >
                            <FormControl>
                              <Checkbox
                                checked={field.value === option.id}
                                onCheckedChange={(checked) => {
                                  if (checked) {
                                    field.onChange(option.id)
                                    onChange({
                                      ...data,
                                      resultadoInspeccion: {
                                        ...data.resultadoInspeccion,
                                        favorableDetalle: option.id,
                                      },
                                    } as Instalacion)
                                  }
                                }}
                                disabled={!isEditing}
                              />
                            </FormControl>
                            <FormLabel className='font-normal'>
                              {option.label}
                            </FormLabel>
                          </div>
                        ))}
                      </div>
                    </FormItem>
                  )}
                />
              ) : resultadoInspeccion === false ? (
                <FormField
                  control={form.control}
                  name='resultadoInspeccion.desfavorableDetalle'
                  render={({ field }) => (
                    <FormItem>
                      <div className='items-left flex space-x-4'>
                        {resultadoInspeccionDesfavorableDetalle.map(
                          (option) => (
                            <div
                              key={option.id}
                              className='flex items-center space-x-2'
                            >
                              <FormControl>
                                <Checkbox
                                  checked={field.value === option.id}
                                  onCheckedChange={(checked) => {
                                    if (checked) {
                                      field.onChange(option.id)
                                      onChange({
                                        ...data,
                                        resultadoInspeccion: {
                                          ...data.resultadoInspeccion,
                                          desfavorableDetalle: option.id,
                                        },
                                      } as Instalacion)
                                    }
                                  }}
                                  disabled={!isEditing}
                                />
                              </FormControl>
                              <FormLabel className='font-normal'>
                                {option.label}
                              </FormLabel>
                            </div>
                          )
                        )}
                      </div>
                    </FormItem>
                  )}
                />
              ) : null}
            </div>
          </CardContent>
        </Card>
        {tipoAscensor !== 'lenta' ? (
          <Card>
            <CardHeader>
              <CardTitle>
                Medidas mínimas de seguridad a implantar en los ascensores
                existentes (Anexo VII, R.D. 355/2024)
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className='space-y-6 text-start'>
                <div className='text-sm text-muted-foreground'>
                  <p className='mb-2'>
                    * Se marcarán las medidas que sean aplicables al ascensor
                    cuando se detecte que no dispone de las mismas y aún no ha
                    vencido el plazo otorgado para ello. Será necesario activar
                    la opción de adjuntar el Anexo que informará de la necesidad
                    de implementar las medidas que se seleccionen a continuación
                    en el certificado de inspección.
                  </p>
                  <p className='mb-2'>
                    En el campo observaciones de la pestaña expedientes, será
                    necesario escribir "SE ADJUNTA ANEXO I CON LAS MEDIDAS DE
                    SEGURIDAD A IMPLANTAR SEGÚN EL ANEXO VII, DEL R.D.
                    355/2024". Se indicará la fecha de primera detección de la
                    falta de las medidas, que constará en el anexo para que se
                    tenga en cuenta en la siguiente inspección periódica.
                  </p>
                  <p>
                    * El anexo solo deberá adjuntarse en aquellos casos en que
                    sea necesario informar de que no se cumple alguna de las
                    medidas, sin que aún no se pueda poner como defecto por no
                    haberse vencido el plazo otorgado para ello
                  </p>
                </div>

                <div className='flex flex-col gap-8'>
                  <FormField
                    control={form.control}
                    name='medidasMinimas.fecha'
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className='hidden sm:block'>
                          Fecha de Detección
                        </FormLabel>
                        <FormControl>
                          <Input
                            className='w-fit'
                            type='date'
                            {...field}
                            value={field.value}
                            readOnly={bloqueado}
                            onChange={(e) => {
                              const value = e.target.value
                              field.onChange(value)
                              onChange({
                                ...data,
                                medidasMinimas: {
                                  ...data.medidasMinimas,
                                  fecha: value,
                                },
                              } as Instalacion)
                            }}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name='medidasMinimas.adjuntarAnexo'
                    render={({ field }) => (
                      <FormItem className='flex flex-col'>
                        <FormLabel>
                          ADJUNTAR ANEXO A INFORME DE INSPECCIÓN
                        </FormLabel>
                        <FormControl>
                          <div className='flex items-center space-x-2'>
                            <Switch
                              checked={field.value}
                              onCheckedChange={(checked) => {
                                field.onChange(checked)
                                setShowMedidas(checked)
                                onChange({
                                  ...data,
                                  medidasMinimas: {
                                    ...data.medidasMinimas,
                                    adjuntarAnexo: checked,
                                  },
                                } as Instalacion)
                              }}
                            />
                          </div>
                        </FormControl>
                      </FormItem>
                    )}
                  />
                </div>

                {showMedidas && (
                  <div className='mt-6 rounded-md border p-4'>
                    <div className='mb-4 flex items-center justify-between'>
                      <h3 className='text-sm font-medium'>
                        MARCAR MEDIDAS QUE SE DEBAN PONER COMO OBSERVACIÓN EN
                        CERTIFICADO
                      </h3>
                    </div>
                    <div className='max-h-80 space-y-3 overflow-y-auto pr-2'>
                      {medidasSeguridad.map((medida) => (
                        <div
                          key={medida.id}
                          className='flex items-start space-x-2'
                        >
                          <Checkbox
                            id={`medida-${medida.id}`}
                            checked={data.medidasMinimas?.medidas.includes(
                              medida.id
                            )}
                            onCheckedChange={() =>
                              onChange({
                                ...data,
                                medidasMinimas: {
                                  ...data.medidasMinimas,
                                  medidas:
                                    data.medidasMinimas?.medidas.includes(
                                      medida.id
                                    )
                                      ? data.medidasMinimas.medidas.filter(
                                          (m) => m !== medida.id
                                        )
                                      : [
                                          ...(data.medidasMinimas?.medidas ||
                                            []),
                                          medida.id,
                                        ],
                                },
                              } as Instalacion)
                            }
                          />
                          <label
                            htmlFor={`measure-${medida.id}`}
                            className='cursor-pointer text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70'
                          >
                            {medida.label}
                          </label>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className='mt-4 text-sm text-muted-foreground'>
                  <p>
                    * Estas observaciones deberán constar tanto en los
                    certificados de primera como de segunda visita
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        ) : null}
        <Button type='submit' className='w-full' disabled={isLoading}>
          {isLoading ? <Loader2 className='animate-spin' /> : 'Guardar'}
        </Button>
      </form>
      <Toaster />
    </Form>
  )
}
