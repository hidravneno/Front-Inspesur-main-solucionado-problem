import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { sendSolicitudInformacion } from '@/data/info'
import { Mail, MapPin, Phone } from 'lucide-react'
import { toast } from '@/hooks/use-toast'
import { Button } from '@/components/ui/button'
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
  contactFormDefaultValues,
  contactFormSchema,
  ContactFormValues,
} from '@/features/landing/schemas/contactForm'

export const Contacto = () => {
  const [isSubmitting, setIsSubmitting] = useState(false)

  const form = useForm<ContactFormValues>({
    resolver: zodResolver(contactFormSchema),
    defaultValues: contactFormDefaultValues,
  })

  async function onSubmit(data: ContactFormValues) {
    setIsSubmitting(true)
    try {
      const response = await sendSolicitudInformacion(data)

      if (!response) {
        throw new Error('Error al enviar la solicitud de información')
      }

      toast({
        title: 'Mensaje enviado correctamente',
        description: 'Nos pondremos en contacto contigo lo antes posible.',
        duration: 3000,
      })

      form.reset()
    } catch (e) {
      const error = e as Error
      toast({
        title: 'Error al enviar el mensaje',
        description: `Por favor, inténtalo de nuevo más tarde. Error: ${error.message}`,
        variant: 'destructive',
        duration: 3000,
      })
    } finally {
      setIsSubmitting(false)
      window.scrollTo({
        top: 0,
        behavior: 'smooth',
      })
    }
  }

  return (
    <section id='contacto' className='py-16 text-white bg-sage-600 md:py-24'>
      <div className='container'>
        <div className='grid items-center gap-12 lg:grid-cols-2'>
          <div className='space-y-6'>
            <h2 className='text-3xl font-bold tracking-tight sm:text-4xl'>
              ¿Necesitas una inspección?
            </h2>
            <p className='text-lg text-sage-100'>
              Contacta con nosotros hoy mismo y descubre cómo podemos ayudarte a
              mantener tus ascensores seguros y en cumplimiento con la normativa
              vigente.
            </p>

            <div className='mt-8 space-y-4'>
              <div className='flex items-center gap-4'>
                <Phone className='w-6 h-6 text-sage-200' />
                <span className='text-lg'>+34 611 677 134</span>
              </div>

              <div className='flex items-center gap-4'>
                <Mail className='w-6 h-6 text-sage-200' />
                <span className='text-lg'>
                  alejandro.pr@inspeccionesdelsur.es
                </span>
              </div>

              <div className='flex items-center gap-4'>
                <MapPin className='w-6 h-6 text-sage-200' />
                <span className='text-lg'>Peal de Becerro, Jaén</span>
              </div>
            </div>
          </div>

          <div className='p-6 bg-white rounded-lg shadow-lg'>
            <h3 className='mb-4 text-xl font-bold text-gray-900'>
              Solicita información
            </h3>
            <Form {...form}>
              <form
                onSubmit={form.handleSubmit(onSubmit)}
                className='space-y-4'
              >
                <div className='grid gap-4 sm:grid-cols-2'>
                  <FormField
                    control={form.control}
                    name='nombre'
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className='text-sm font-medium text-gray-700'>
                          Nombre
                        </FormLabel>
                        <FormControl>
                          <Input
                            className='text-black'
                            placeholder='Tu nombre'
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name='email'
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className='text-sm font-medium text-gray-700'>
                          Email
                        </FormLabel>
                        <FormControl>
                          <Input
                            className='text-black'
                            type='email'
                            placeholder='tu@email.com'
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name='telefono'
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className='text-sm font-medium text-gray-700'>
                        Teléfono
                      </FormLabel>
                      <FormControl>
                        <Input
                          className='text-black'
                          type='tel'
                          placeholder='+34 600 000 000'
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name='mensaje'
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className='text-sm font-medium text-gray-700'>
                        Mensaje
                      </FormLabel>
                      <FormControl>
                        <Textarea
                          className='text-black'
                          rows={4}
                          placeholder='Escribe aquí tu consulta o mensaje...'
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <Button
                  type='submit'
                  className='w-full text-white bg-sage-600 hover:bg-sage-700'
                  disabled={isSubmitting}
                >
                  {isSubmitting ? 'Enviando...' : 'Enviar Solicitud'}
                </Button>
              </form>
            </Form>
          </div>
        </div>
      </div>
      <Toaster />
    </section>
  )
}
