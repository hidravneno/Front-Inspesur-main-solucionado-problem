import { useEffect, useState } from 'react'
import { z } from 'zod'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useRouter } from '@tanstack/react-router'
import { createSolicitudInspeccion } from '@/data/info'
import { toast } from '@/hooks/use-toast'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Form } from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Toaster } from '@/components/ui/toaster'
import { Footer } from '@/features/landing/components/Footer'
import {
  solicitudDefaultValues,
  solicitudInspeccionSchema,
} from './schemas/solicitudInspeccion'

type Solicitud = z.infer<typeof solicitudInspeccionSchema>

export default function SolicitudForm() {
  const router = useRouter()

  const form = useForm<Solicitud>({
    resolver: zodResolver(solicitudInspeccionSchema),
    defaultValues: solicitudDefaultValues,
  })

  const [showAccountField, setShowAccountField] = useState(false)

  const formaPago = form.watch('formaPago')

  useEffect(() => {
    setShowAccountField(formaPago === 'recibo')
  }, [formaPago])

  async function onSubmit(data: Solicitud) {
    try {
      console.log('Formulario enviado: ', data)
      const response = await createSolicitudInspeccion(data)

      if (!response) {
        throw new Error('Error al enviar la solicitud de inspección')
      }

      toast({
        title: 'Solicitud enviada correctamente',
        description: 'Gracias por completar el formulario de inspección.',
        duration: 3000,
      })
    } catch (e) {
      const error = e as Error
      toast({
        title: 'Error al enviar la solicitud',
        description: `Por favor, revisa los campos del formulario. Error: ${error.message}`,
        variant: 'destructive',
        duration: 3000,
      })
    } finally {
      router.navigate({
        to: '/landing',
        search: { scrollTo: 'top' },
      })
    }
  }

  function onError() {
    console.log('Error en el formulario: ', form)
    toast({
      title: 'Error al enviar la solicitud',
      description: 'Por favor, revisa los campos del formulario.',
      variant: 'destructive',
      duration: 3000,
    })
  }

  return (
    <div>
      <main id='top'>
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(onSubmit, onError)}
            className='p-6 bg-white rounded-lg shadow-lg md:p-8'
          >
            <Card>
              <CardHeader className='mb-8 text-center'>
                <CardTitle className='text-2xl font-bold text-sage-600 md:text-3xl'>
                  SOLICITUD DE INSPECCIÓN
                </CardTitle>
              </CardHeader>

              <CardContent className='grid gap-6'>
                <div className='space-y-6'>
                  <div className='space-y-2'>
                    <Label htmlFor='tipoInspeccion' className='font-medium'>
                      TIPO DE INSPECCIÓN:
                    </Label>
                    <RadioGroup
                      onValueChange={(value) =>
                        form.setValue('tipoInspeccion', value)
                      }
                      defaultValue={form.getValues('tipoInspeccion')}
                      className='flex flex-col gap-2 sm:flex-row sm:gap-4'
                    >
                      <div className='flex items-center space-x-2'>
                        <RadioGroupItem value='inicial' id='inicial' />
                        <Label htmlFor='inicial'>Inicial</Label>
                      </div>
                      <div className='flex items-center space-x-2'>
                        <RadioGroupItem value='periodica' id='periodica' />
                        <Label htmlFor='periodica'>Periódica</Label>
                      </div>
                    </RadioGroup>
                    {form.formState.errors.tipoInspeccion && (
                      <p className='text-sm text-red-500'>
                        {form.formState.errors.tipoInspeccion.message}
                      </p>
                    )}
                  </div>

                  <div className='space-y-2'>
                    <Label htmlFor='tipoAscensor' className='font-medium'>
                      TIPO DE ASCENSOR:
                    </Label>
                    <RadioGroup
                      onValueChange={(value) =>
                        form.setValue('tipoAscensor', value)
                      }
                      defaultValue={form.getValues('tipoAscensor')}
                      className='flex flex-col gap-2 sm:flex-row sm:gap-4'
                    >
                      <div className='flex items-center space-x-2'>
                        <RadioGroupItem value='normal' id='normal' />
                        <Label htmlFor='normal'>Normal</Label>
                      </div>
                      <div className='flex items-center space-x-2'>
                        <RadioGroupItem value='reducida' id='reducida' />
                        <Label htmlFor='reducida'>Velocidad Reducida</Label>
                      </div>
                    </RadioGroup>
                    {form.formState.errors.tipoAscensor && (
                      <p className='text-sm text-red-500'>
                        {form.formState.errors.tipoAscensor.message}
                      </p>
                    )}
                  </div>

                  <div className='space-y-2'>
                    <Label htmlFor='titular' className='font-medium'>
                      TITULAR O COMUNIDAD DE PROPIETARIOS:
                    </Label>
                    <Input
                      id='titular'
                      {...form.register('titular')}
                      className='w-full'
                    />
                    {form.formState.errors.titular && (
                      <p className='text-sm text-red-500'>
                        {form.formState.errors.titular.message}
                      </p>
                    )}
                  </div>

                  <div className='space-y-2'>
                    <Label htmlFor='cifNif' className='font-medium'>
                      CIF/NIF:
                    </Label>
                    <Input
                      id='cifNif'
                      {...form.register('cifNif')}
                      className='w-full'
                    />
                    {form.formState.errors.cifNif && (
                      <p className='text-sm text-red-500'>
                        {form.formState.errors.cifNif.message}
                      </p>
                    )}
                  </div>

                  <div className='space-y-2'>
                    <Label htmlFor='direccionFiscal' className='font-medium'>
                      DIRECCIÓN FISCAL:
                    </Label>
                    <Input
                      id='direccionFiscal'
                      {...form.register('direccionFiscal')}
                      className='w-full'
                    />
                    {form.formState.errors.direccionFiscal && (
                      <p className='text-sm text-red-500'>
                        {form.formState.errors.direccionFiscal.message}
                      </p>
                    )}
                  </div>

                  <div className='space-y-2'>
                    <Label
                      htmlFor='direccionInstalacion'
                      className='font-medium'
                    >
                      DIRECCIÓN DE LA INSTALACIÓN:
                    </Label>
                    <Input
                      id='direccionInstalacion'
                      {...form.register('direccionInstalacion')}
                      className='w-full'
                    />
                    {form.formState.errors.direccionInstalacion && (
                      <p className='text-sm text-red-500'>
                        {form.formState.errors.direccionInstalacion.message}
                      </p>
                    )}
                  </div>

                  <div className='space-y-4'>
                    <Label className='text-lg font-medium'>
                      DATOS DE CONTACTO
                    </Label>

                    <div className='pl-4 space-y-2'>
                      <Label htmlFor='nombreContacto' className='font-medium'>
                        NOMBRE:
                      </Label>
                      <Input
                        id='nombreContacto'
                        {...form.register('nombreContacto')}
                        className='w-full'
                      />
                      {form.formState.errors.nombreContacto && (
                        <p className='text-sm text-red-500'>
                          {form.formState.errors.nombreContacto.message}
                        </p>
                      )}
                    </div>

                    <div className='pl-4 space-y-2'>
                      <Label htmlFor='posicionContacto' className='font-medium'>
                        POSICIÓN:
                      </Label>
                      <Select
                        onValueChange={(value) =>
                          form.setValue(
                            'posicionContacto',
                            value as
                              | 'titular'
                              | 'presidente'
                              | 'administrador'
                              | 'otro'
                          )
                        }
                        defaultValue={form.getValues('posicionContacto')}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder='Seleccione una posición' />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value='presidente'>
                            Presidente/a
                          </SelectItem>
                          <SelectItem value='administrador'>
                            Administrador/a
                          </SelectItem>
                          <SelectItem value='titular'>Titular</SelectItem>
                          <SelectItem value='otro'>Otro</SelectItem>
                        </SelectContent>
                      </Select>
                      {form.formState.errors.posicionContacto && (
                        <p className='text-sm text-red-500'>
                          {form.formState.errors.posicionContacto.message}
                        </p>
                      )}
                    </div>

                    <div className='pl-4 space-y-2'>
                      <Label htmlFor='telefonoContacto' className='font-medium'>
                        TELÉFONO:
                      </Label>
                      <Input
                        id='telefonoContacto'
                        {...form.register('telefonoContacto')}
                        className='w-full'
                        type='tel'
                      />
                      {form.formState.errors.telefonoContacto && (
                        <p className='text-sm text-red-500'>
                          {form.formState.errors.telefonoContacto.message}
                        </p>
                      )}
                    </div>

                    <div className='pl-4 space-y-2'>
                      <Label htmlFor='emailContacto' className='font-medium'>
                        EMAIL:
                      </Label>
                      <Input
                        id='emailContacto'
                        {...form.register('emailContacto')}
                        className='w-full'
                        type='email'
                      />
                      {form.formState.errors.emailContacto && (
                        <p className='text-sm text-red-500'>
                          {form.formState.errors.emailContacto.message}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className='space-y-2'>
                    <Label
                      htmlFor='empresaMantenimiento'
                      className='font-medium'
                    >
                      EMPRESA DE MANTENIMIENTO/INSTALACIÓN DEL ASCENSOR:
                    </Label>
                    <Input
                      id='empresaMantenimiento'
                      {...form.register('empresaMantenimiento')}
                      className='w-full'
                    />
                    {form.formState.errors.empresaMantenimiento && (
                      <p className='text-sm text-red-500'>
                        {form.formState.errors.empresaMantenimiento.message}
                      </p>
                    )}
                  </div>

                  <div className='space-y-2'>
                    <Label htmlFor='raeAscensor' className='font-medium'>
                      RAE DEL ASCENSOR (NÚMERO QUE HAY EN UNA PEGATINA DE LA
                      CABINA):
                    </Label>
                    <Input
                      id='raeAscensor'
                      {...form.register('raeAscensor')}
                      className='w-full'
                    />
                    {form.formState.errors.raeAscensor && (
                      <p className='text-sm text-red-500'>
                        {form.formState.errors.raeAscensor.message}
                      </p>
                    )}
                  </div>

                  <div className='space-y-2'>
                    <Label htmlFor='formaPago' className='font-medium'>
                      FORMA DE PAGO:
                    </Label>
                    <Select
                      onValueChange={(value) => {
                        form.setValue(
                          'formaPago',
                          value as 'recibo' | 'transferencia' | 'efectivo'
                        )
                        setShowAccountField(value === 'recibo')
                      }}
                      defaultValue={form.getValues('formaPago')}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder='Seleccione forma de pago' />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value='recibo'>Recibo Bancario</SelectItem>
                        <SelectItem value='transferencia'>
                          Transferencia
                        </SelectItem>
                        <SelectItem value='efectivo'>Efectivo</SelectItem>
                      </SelectContent>
                    </Select>
                    {form.formState.errors.formaPago && (
                      <p className='text-sm text-red-500'>
                        {form.formState.errors.formaPago.message}
                      </p>
                    )}
                  </div>

                  {showAccountField && (
                    <div className='space-y-2'>
                      <Label htmlFor='numeroCuenta' className='font-medium'>
                        Nº DE CUENTA:
                      </Label>
                      <Input
                        id='numeroCuenta'
                        {...form.register('numeroCuenta')}
                        className='w-full'
                      />
                      {form.formState.errors.numeroCuenta && (
                        <p className='text-sm text-red-500'>
                          {form.formState.errors.numeroCuenta.message}
                        </p>
                      )}
                    </div>
                  )}

                  <div className='pt-4'>
                    <Button
                      type='submit'
                      className='w-full text-white bg-sage-600 hover:bg-sage-700'
                    >
                      Enviar Solicitud
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </form>
          <Toaster />
        </Form>
      </main>
      <Footer />
    </div>
  )
}
