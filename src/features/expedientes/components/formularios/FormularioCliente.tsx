import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { createCliente, putClienteById } from '@/data/clientes'
import { CheckCircle2, Loader2, Search } from 'lucide-react'
import { toast } from '@/hooks/use-toast'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Spinner } from '@/components/ui/spinner'
import { Toaster } from '@/components/ui/toaster'
import {
  Cliente,
  clienteDefaultValues,
  clienteSchema,
} from '@/features/expedientes/components/formularios/schemas/clientes/Cliente'
import { obtenerUbicacionConLaCalle, Ubicacion } from './utils/getGeolocate'

export function FormularioCliente({
  isEditing,
  isCreating,
  data,
  expedienteId,
  onChange,
}: {
  isEditing: boolean
  isCreating: boolean
  data: Cliente
  expedienteId: string | undefined
  onChange: (data: Cliente) => void
}) {
  const form = useForm<Cliente>({
    resolver: zodResolver(clienteSchema),
    defaultValues: clienteDefaultValues,
  })
  const [isLoading, setIsLoading] = useState(false)

  const [isSearching, setIsSearching] = useState(false)
  const [ubicaciones, setUbicaciones] = useState<Ubicacion[]>([])
  const [dialogOpen, setDialogOpen] = useState(false)
  const [selectedUbicacionIndex, setSelectedUbicacionIndex] =
    useState<number>(0)

  useEffect(() => {
    if (data) {
      form.reset({
        ...data,
      })
    }
  }, [data, form])

  const handleAddressSearch = async () => {
    const direccion = form.getValues('direccion')

    if (!direccion) return

    setIsSearching(true)

    try {
      const ubicacionesResult = await obtenerUbicacionConLaCalle(direccion)

      if (!ubicacionesResult || ubicacionesResult.length === 0) {
        toast({
          variant: 'destructive',
          title: 'Error',
          description: 'No se ha podido obtener la ubicación',
          duration: 3000,
          className: 'border border-red-800 shadow-lg w-fit mx-auto',
        })
        return
      }

      // Si solo hay un resultado, usarlo directamente
      if (ubicacionesResult.length === 1) {
        applyUbicacion(ubicacionesResult[0])
      } else {
        // Si hay múltiples resultados, mostrar el diálogo de selección
        setUbicaciones(ubicacionesResult)
        setSelectedUbicacionIndex(0) // Seleccionar el primero por defecto
        setDialogOpen(true)
      }
    } catch (error) {
      console.error('Error al buscar la dirección:', error)
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Error al buscar la dirección',
        duration: 3000,
        className: 'border border-red-800 shadow-lg w-fit mx-auto',
      })
    } finally {
      setIsSearching(false)
    }
  }

  // Función para aplicar la ubicación seleccionada
  const applyUbicacion = (ubicacion: Ubicacion) => {
    // Actualizar los campos del formulario
    form.setValue('direccion', ubicacion.direccion)
    form.setValue('poblacion', ubicacion.poblacion)
    form.setValue('provincia', ubicacion.provincia)
    form.setValue('codigoPostal', ubicacion.codigoPostal)

    // Actualizar los datos
    onChange({
      ...data,
      direccion: ubicacion.direccion,
      poblacion: ubicacion.poblacion,
      provincia: ubicacion.provincia,
      codigoPostal: ubicacion.codigoPostal,
    })
  }

  // Función para manejar la selección de una ubicación
  const handleSelectUbicacion = () => {
    const ubicacion = ubicaciones[selectedUbicacionIndex]
    if (ubicacion) {
      applyUbicacion(ubicacion)
      setDialogOpen(false)
    }
  }

  async function onSubmit(data: Cliente) {
    setIsLoading(true)
    try {
      let response
      if (isCreating) {
        if (data.id) response = await putClienteById(data.id, data)
        else {
          response = await createCliente(data, expedienteId)
          onChange({
            ...data,
            id: response.data.id,
          } as Cliente)
        }
      } else if (!isCreating && isEditing)
        response = await putClienteById(data.id, data)
      else throw new Error('No esta en modo creación ni edición')

      console.log('Response: ', response)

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
        console.log('Datos enviados correctamente')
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
            <CardTitle>Cliente</CardTitle>
          </CardHeader>
          <CardContent className='grid gap-6'>
            <div className='grid grid-cols-2 gap-4'>
              <FormField
                control={form.control}
                name='nombre'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Cliente</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        readOnly={!isEditing}
                        className='text-center'
                        onChange={(e) => {
                          const value = e.target.value.toUpperCase()
                          field.onChange(value)
                          onChange({
                            ...data,
                            nombre: value,
                          } as Cliente)
                        }}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name='nifCliente'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>NIF</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        readOnly={!isEditing}
                        className='text-center'
                        onChange={(e) => {
                          const value = e.target.value.toUpperCase()
                          field.onChange(value)
                          onChange({
                            ...data,
                            nifCliente: value,
                          } as Cliente)
                        }}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <div className='grid grid-cols-3 gap-4'>
              <FormField
                control={form.control}
                name='contacto'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        value={field.value ?? ''}
                        readOnly={!isEditing}
                        className='text-center'
                        onChange={(e) => {
                          const value = e.target.value
                          field.onChange(value)
                          onChange({
                            ...data,
                            contacto: value,
                          } as Cliente)
                        }}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name='telefono1'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Teléfono 1</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        value={field.value ?? ''}
                        type='tel'
                        readOnly={!isEditing}
                        className='text-center'
                        onChange={(e) => {
                          const value = e.target.value
                          field.onChange(value)
                          onChange({
                            ...data,
                            telefono1: value,
                          } as Cliente)
                        }}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name='telefono2'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Teléfono 2</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        value={field.value ?? ''}
                        type='tel'
                        readOnly={!isEditing}
                        className='text-center'
                        onChange={(e) => {
                          const value = e.target.value
                          field.onChange(value)
                          onChange({
                            ...data,
                            telefono2: value,
                          } as Cliente)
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
              name='quierePresentar'
              render={({ field }) => (
                <FormItem className='flex flex-row items-start space-x-3 space-y-0'>
                  <FormControl>
                    <Checkbox
                      checked={field.value}
                      onCheckedChange={(checked) => {
                        field.onChange(checked)
                        onChange({
                          ...data,
                          quierePresentar: checked,
                        } as Cliente)
                      }}
                      disabled={!isEditing}
                    />
                  </FormControl>
                  <FormLabel className='font-normal'>
                    El titular ha comunicado que quiere presenciar la inspección
                  </FormLabel>
                </FormItem>
              )}
            />
          </CardContent>
        </Card>

        <>
          {isSearching ? (
            <Card className='max-h-[300px]'>
              <CardHeader>
                <CardTitle>Dirección Inspección</CardTitle>
                <div className='flex items-center justify-center'>
                  <Spinner className='h-6 w-6' />
                </div>
              </CardHeader>
            </Card>
          ) : (
            <Card>
              <CardHeader>
                <CardTitle>Dirección Inspección</CardTitle>
              </CardHeader>
              <CardContent className='grid gap-6'>
                <FormField
                  control={form.control}
                  name='direccion'
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Dirección</FormLabel>
                      <div className='flex gap-2'>
                        <FormControl>
                          <Input
                            {...field}
                            value={field.value?.toUpperCase() ?? ''}
                            placeholder='Calle, número, piso...'
                            readOnly={!isEditing}
                            className='text-center'
                            onChange={(e) => {
                              const value = e.target.value.toUpperCase()
                              field.onChange(value)
                              onChange({
                                ...data,
                                direccion: value,
                              })
                            }}
                          />
                        </FormControl>
                        {isEditing && (
                          <Button
                            type='button'
                            variant='outline'
                            size='icon'
                            onClick={handleAddressSearch}
                            disabled={isSearching}
                          >
                            <Search className='h-4 w-4' />
                          </Button>
                        )}
                      </div>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div className='grid grid-cols-3 gap-4'>
                  <FormField
                    control={form.control}
                    name='poblacion'
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Población</FormLabel>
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
                                poblacion: value,
                              })
                            }}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name='provincia'
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Provincia</FormLabel>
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
                                provincia: value,
                              })
                            }}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name='codigoPostal'
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Código Postal</FormLabel>
                        <FormControl>
                          <Input
                            {...field}
                            value={field.value ?? ''}
                            readOnly={!isEditing}
                            placeholder='23001'
                            className='text-center'
                            onChange={(e) => {
                              const value = e.target.value
                              if (/^\d*$/.test(value)) {
                                field.onChange(value)
                                onChange({
                                  ...data,
                                  codigoPostal: Number(value),
                                })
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
              </CardContent>
            </Card>
          )}

          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogContent className='sm:max-w-md'>
              <DialogHeader>
                <DialogTitle>Seleccionar ubicación</DialogTitle>
                <DialogDescription>
                  Se han encontrado varias direcciones. Por favor, seleccione la
                  correcta.
                </DialogDescription>
              </DialogHeader>

              <div className='py-4'>
                <div className='max-h-[60vh] overflow-y-auto pr-2'>
                  <RadioGroup
                    value={selectedUbicacionIndex.toString()}
                    onValueChange={(value) =>
                      setSelectedUbicacionIndex(Number.parseInt(value))
                    }
                    className='space-y-3'
                  >
                    {ubicaciones.map((ubicacion, index) => (
                      <div
                        key={index}
                        className='flex items-center space-x-2 rounded-md border p-3'
                      >
                        <RadioGroupItem
                          value={index.toString()}
                          id={`ubicacion-${index}`}
                        />
                        <Label
                          htmlFor={`ubicacion-${index}`}
                          className='flex-1 cursor-pointer'
                        >
                          <div className='font-medium'>
                            {ubicacion.direccion}
                          </div>
                          <div className='text-sm text-muted-foreground'>
                            {ubicacion.poblacion}, {ubicacion.provincia}, CP:{' '}
                            {ubicacion.codigoPostal}
                          </div>
                        </Label>
                      </div>
                    ))}
                  </RadioGroup>
                </div>
              </div>

              <div className='flex justify-end gap-3'>
                <Button variant='outline' onClick={() => setDialogOpen(false)}>
                  Cancelar
                </Button>
                <Button onClick={handleSelectUbicacion}>Seleccionar</Button>
              </div>
            </DialogContent>
          </Dialog>
        </>
        <Button type='submit' className='w-full' disabled={isLoading}>
          {isLoading ? <Loader2 className='animate-spin' /> : 'Guardar'}
        </Button>
      </form>
      <Toaster />
    </Form>
  )
}
