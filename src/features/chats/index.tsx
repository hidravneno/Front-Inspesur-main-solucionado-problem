/* eslint-disable */
import type React from 'react'
import { useState } from 'react'
import { Fragment } from 'react/jsx-runtime'
import { format } from 'date-fns'
import {
  IconArrowLeft,
  IconDotsVertical,
  IconEdit,
  IconMessages,
  IconPaperclip,
  IconPhone,
  IconPhotoPlus,
  IconPlus,
  IconSearch,
  IconSend,
  IconVideo,
} from '@tabler/icons-react'
import { getAllSolicitudesInspeccion } from '@/data/info'
import { cn } from '@/lib/utils'
import { useToast } from '@/hooks/use-toast'
import { useFetch } from '@/hooks/useFetch'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { Header } from '@/components/layout/header'
import { Main } from '@/components/layout/main'
import { ProfileDropdown } from '@/components/profile-dropdown'
import { Search } from '@/components/search'
import { ThemeSwitch } from '@/components/theme-switch'
import type {
  SolicitudesResponse,
  SolicitudInspeccion,
} from '@/features/landing/schemas/solicitudInspeccion'
import ErrorMessage from '../errors/errorMessage'
import { NewChat } from './components/new-chat'
import type { ChatUser, Convo } from './data/chat-types'

// Fake Data
// import { conversations } from './data/convo.json'

export default function Chats() {
  // Añadir un estado para el filtro de estado después del estado de búsqueda
  const [search, setSearch] = useState('')
  const [estadoFilter, setEstadoFilter] = useState<string>('todos')
  const [selectedUser, setSelectedUser] = useState<ChatUser | null>(null)
  const [mobileSelectedUser, setMobileSelectedUser] = useState<ChatUser | null>(
    null
  )
  const [createConversationDialogOpened, setCreateConversationDialog] =
    useState(false)
  const [messageText, setMessageText] = useState('')
  const [isSending, setIsSending] = useState(false)
  const { toast } = useToast()

  const {
    data,
    loading,
    error,
  }: {
    data: SolicitudesResponse | null
    loading: boolean
    error: string | null
  } = useFetch(getAllSolicitudesInspeccion, undefined, 'solicitudes')

  // Extraer las solicitudes y los contadores de estados
  const solicitudes: SolicitudInspeccion[] = Array.isArray(data?.solicitudes)
    ? data.solicitudes
    : []
  const pendientes = data?.pendientes || 0
  const aceptadas = data?.aceptadas || 0
  const rechazadas = data?.rechazadas || 0

  // Extraer el email de contacto de la solicitud seleccionada
  const getContactEmail = (id: number): string | null => {
    if (!solicitudes.length) return null
    const solicitud = solicitudes.find((item) => item.id === id)
    return solicitud ? solicitud.emailContacto : null
  }

  // Función para enviar el mensaje y el correo electrónico
  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!messageText.trim() || !selectedUser) return

    const contactEmail = getContactEmail(Number(selectedUser.id))
    if (!contactEmail) {
      toast({
        title: 'Error',
        description: 'No se encontró el email de contacto para esta solicitud',
        variant: 'destructive',
      })
      return
    }

    setIsSending(true)

    try {
      // Enviar el correo electrónico por la API
      // const response = await fetch('/api/send-email', {
      //   method: 'POST',
      //   headers: {
      //     'Content-Type': 'application/json',
      //   },
      //   body: JSON.stringify({
      //     to: contactEmail,
      //     subject: `Respuesta a su solicitud de inspección #${selectedUser.id}`,
      //     message: messageText,
      //     solicitudId: selectedUser.id,
      //   }),
      // })

      // if (!response.ok) {
      //   throw new Error('Error al enviar el correo electrónico')
      // }

      throw new Error('Error al enviar el correo electrónico')

      // Actualizar el estado local para mostrar el mensaje enviado
      // if (selectedUser) {
      //   const updatedUser = {
      //     ...selectedUser,
      //     messages: [
      //       {
      //         sender: 'Tú',
      //         message: messageText,
      //         timestamp: new Date(),
      //       },
      //       ...selectedUser.messages,
      //     ],
      //   }

      //   setSelectedUser(updatedUser)
      //   setMessageText('')

      //   toast({
      //     title: 'Mensaje enviado',
      //     description: `Se ha enviado un correo electrónico a ${contactEmail}`,
      //   })
      // }
    } catch (error) {
      console.error('Error:', error)
      toast({
        title: 'Error',
        description: 'No se pudo enviar el mensaje. Inténtelo de nuevo.',
        variant: 'destructive',
      })
    } finally {
      setIsSending(false)
    }
  }

  // Modificar la transformación de datos para incluir toda la información en el mensaje
  const transformedData = solicitudes.length
    ? solicitudes.map((item) => ({
        id: item.id,
        profile: `/placeholder.svg?height=40&width=40`,
        username: item.titular?.substring(0, 2).toUpperCase() || 'NN',
        fullName: item.titular || 'Sin titular',
        title: `${item.tipoInspeccion || 'N/A'} - ${item.tipoAscensor || 'N/A'}`,
        messages: [
          {
            sender: item.nombreContacto || 'Contacto desconocido',
            message: `
            Estado: ${item.estado || 'N/A'}
            Tipo Inspección: ${item.tipoInspeccion || 'N/A'}
            Tipo Ascensor: ${item.tipoAscensor || 'N/A'}
            CIF/NIF: ${item.cifNif || 'N/A'}
            Dirección Fiscal: ${item.direccionFiscal || 'N/A'}
            Dirección Instalación: ${item.direccionInstalacion || 'N/A'}
            Contacto: ${item.nombreContacto || 'N/A'} (${item.posicionContacto || 'N/A'})
            Teléfono: ${item.telefonoContacto || 'N/A'}
            Email: ${item.emailContacto || 'N/A'}
            Empresa Mantenimiento: ${item.empresaMantenimiento || 'N/A'}
            RAE Ascensor: ${item.raeAscensor || 'N/A'}
            Forma Pago: ${item.formaPago || 'N/A'}
            ${item.numeroCuenta ? `Número Cuenta: ${item.numeroCuenta}` : ''}
          `,
            timestamp: item.createdAt ? new Date(item.createdAt) : 'Sin fecha',
          },
        ],
      }))
    : []

  // Modificar el filtrado para incluir el filtro de estado
  const filteredChatList = transformedData.filter(({ fullName, messages }) => {
    const matchesSearch = fullName
      .toLowerCase()
      .includes(search.trim().toLowerCase())

    // Si el estado es "todos", no filtramos por estado
    if (estadoFilter === 'todos') return matchesSearch

    // Extraemos el estado del mensaje
    const messageText = messages[0].message
    const estadoMatch = messageText.match(/Estado: (\w+)/)
    const estado = estadoMatch ? estadoMatch[1] : ''

    return matchesSearch && estado === estadoFilter
  })

  const users = transformedData.map(({ messages, ...user }) => ({
    ...user,
    id: user.id?.toString() || '',
  }))

  if (loading) {
    return (
      <div className='flex items-center justify-center h-full'>
        <p>Cargando datos...</p>
      </div>
    )
  }

  if (error) return <ErrorMessage message={`Error: ${error}`} />

  const currentMessage = selectedUser?.messages.reduce(
    (acc: Record<string, Convo[]>, obj) => {
      const key = format(obj.timestamp, 'd MMM, yyyy')

      // Create an array for the category if it doesn't exist
      if (!acc[key]) {
        acc[key] = []
      }

      // Push the current object to the array
      acc[key].push(obj)

      return acc
    },
    {}
  )

  return (
    <>
      {/* ===== Top Heading ===== */}
      <Header>
        <Search />
        <div className='flex items-center ml-auto space-x-4'>
          <ThemeSwitch />
          <ProfileDropdown />
        </div>
      </Header>

      <Main fixed>
        <section className='flex h-full gap-6'>
          {/* Left Side */}
          <div className='flex flex-col w-full gap-2 sm:w-56 lg:w-72 2xl:w-80'>
            <div className='sticky top-0 z-10 px-4 pb-3 -mx-4 shadow-md bg-background sm:static sm:z-auto sm:mx-0 sm:p-0 sm:shadow-none'>
              <div className='flex items-center justify-between py-2'>
                <div className='flex gap-2'>
                  <h1 className='text-2xl font-bold'>Bandeja</h1>
                  <IconMessages size={20} />
                </div>

                <Button
                  size='icon'
                  variant='ghost'
                  onClick={() => setCreateConversationDialog(true)}
                  className='rounded-lg'
                >
                  <IconEdit size={24} className='stroke-muted-foreground' />
                </Button>
              </div>

              {/* Añadir el selector de estado después del input de búsqueda */}
              <label className='flex items-center w-full h-12 pl-2 space-x-0 border rounded-md border-input focus-within:outline-none focus-within:ring-1 focus-within:ring-ring'>
                <IconSearch size={15} className='mr-2 stroke-slate-500' />
                <span className='sr-only'>Búsqueda</span>
                <input
                  type='text'
                  className='flex-1 w-full text-sm bg-inherit focus-visible:outline-none'
                  placeholder='Buscar chat...'
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </label>

              <div className='mt-2'>
                <select
                  className='w-full p-2 text-sm border rounded-md border-input focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring'
                  value={estadoFilter}
                  onChange={(e) => setEstadoFilter(e.target.value)}
                >
                  <option value='todos'>
                    Todos los estados ({solicitudes.length})
                  </option>
                  <option value='pendiente'>Pendientes ({pendientes})</option>
                  <option value='aceptada'>Aceptadas ({aceptadas})</option>
                  <option value='rechazada'>Rechazadas ({rechazadas})</option>
                </select>
              </div>
            </div>

            <ScrollArea className='h-full p-3 -mx-3'>
              {filteredChatList.map((chatUsr) => {
                const { id, profile, username, messages, fullName } = chatUsr
                const lastConvo = messages[0]
                const lastMsg =
                  lastConvo.sender === 'You'
                    ? `Tú: ${lastConvo.message}`
                    : lastConvo.message
                return (
                  <Fragment key={id}>
                    <button
                      type='button'
                      className={cn(
                        `-mx-1 flex w-full rounded-md px-2 py-2 text-left text-sm hover:bg-secondary/75`,
                        selectedUser?.id === id?.toString() && 'sm:bg-muted'
                      )}
                      onClick={() => {
                        setSelectedUser({
                          ...chatUsr,
                          id: chatUsr.id?.toString() || '',
                          messages: chatUsr.messages.map((msg) => ({
                            ...msg,
                            timestamp:
                              typeof msg.timestamp === 'string'
                                ? msg.timestamp
                                : msg.timestamp.toISOString(),
                          })),
                        })
                        setMobileSelectedUser({
                          ...chatUsr,
                          id: chatUsr.id?.toString() || '',
                          messages: chatUsr.messages.map((msg) => ({
                            ...msg,
                            timestamp:
                              typeof msg.timestamp === 'string'
                                ? msg.timestamp
                                : msg.timestamp.toISOString(),
                          })),
                        })
                      }}
                    >
                      <div className='flex gap-2'>
                        <Avatar>
                          <AvatarImage
                            src={profile || '/placeholder.svg'}
                            alt={username}
                          />
                          <AvatarFallback>{username}</AvatarFallback>
                        </Avatar>
                        <div>
                          <span className='col-start-2 row-span-2 font-medium'>
                            {fullName}
                          </span>
                          <span className='col-start-2 row-span-2 row-start-2 line-clamp-2 text-ellipsis text-muted-foreground'>
                            {lastMsg}
                          </span>
                        </div>
                      </div>
                    </button>
                    <Separator className='my-1' />
                  </Fragment>
                )
              })}
            </ScrollArea>
          </div>

          {/* Right Side */}
          {selectedUser ? (
            <div
              className={cn(
                'absolute inset-0 left-full z-50 hidden w-full flex-1 flex-col rounded-md border bg-primary-foreground shadow-sm transition-all duration-200 sm:static sm:z-auto sm:flex',
                mobileSelectedUser && 'left-0 flex'
              )}
            >
              {/* Top Part */}
              <div className='flex justify-between flex-none p-4 mb-1 shadow-lg rounded-t-md bg-secondary'>
                {/* Left */}
                <div className='flex gap-3'>
                  <Button
                    size='icon'
                    variant='ghost'
                    className='h-full -ml-2 sm:hidden'
                    onClick={() => setMobileSelectedUser(null)}
                  >
                    <IconArrowLeft />
                  </Button>
                  <div className='flex items-center gap-2 lg:gap-4'>
                    <Avatar className='size-9 lg:size-11'>
                      <AvatarImage
                        src={selectedUser.profile || '/placeholder.svg'}
                        alt={selectedUser.username}
                      />
                      <AvatarFallback>{selectedUser.username}</AvatarFallback>
                    </Avatar>
                    <div>
                      <span className='col-start-2 row-span-2 text-sm font-medium lg:text-base'>
                        {selectedUser.fullName}
                      </span>
                      <span className='block col-start-2 row-span-2 row-start-2 text-xs line-clamp-1 max-w-32 text-ellipsis text-nowrap text-muted-foreground lg:max-w-none lg:text-sm'>
                        {selectedUser.title}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Right */}
                <div className='flex items-center gap-1 -mr-1 lg:gap-2'>
                  <Button
                    size='icon'
                    variant='ghost'
                    className='hidden rounded-full size-8 sm:inline-flex lg:size-10'
                  >
                    <IconVideo size={22} className='stroke-muted-foreground' />
                  </Button>
                  <Button
                    size='icon'
                    variant='ghost'
                    className='hidden rounded-full size-8 sm:inline-flex lg:size-10'
                  >
                    <IconPhone size={22} className='stroke-muted-foreground' />
                  </Button>
                  <Button
                    size='icon'
                    variant='ghost'
                    className='h-10 rounded-md sm:h-8 sm:w-4 lg:h-10 lg:w-6'
                  >
                    <IconDotsVertical className='stroke-muted-foreground sm:size-5' />
                  </Button>
                </div>
              </div>

              {/* Conversation */}
              <div className='flex flex-col flex-1 gap-2 px-4 pt-0 pb-4 rounded-md'>
                <div className='flex flex-1 size-full'>
                  <div className='relative flex flex-col flex-1 -mr-4 overflow-y-hidden chat-text-container'>
                    <div className='flex flex-col-reverse justify-start flex-grow w-full h-40 gap-4 py-2 pb-4 pr-4 overflow-y-auto chat-flex'>
                      {currentMessage &&
                        Object.keys(currentMessage).map((key) => (
                          <Fragment key={key}>
                            {currentMessage[key].map((msg, index) => (
                              <div
                                key={`${msg.sender}-${msg.timestamp}-${index}`}
                                className={cn(
                                  'chat-box max-w-96 whitespace-pre-line break-words px-3 py-2 shadow-lg',
                                  msg.sender === 'You' || msg.sender === 'Tú'
                                    ? 'self-end rounded-[16px_16px_0_16px] bg-primary/85 text-primary-foreground/75'
                                    : 'self-start rounded-[16px_16px_16px_0] bg-secondary'
                                )}
                              >
                                <pre className='font-sans whitespace-pre-wrap'>
                                  {msg.message}
                                </pre>
                                <span
                                  className={cn(
                                    'mt-1 block text-xs font-light italic text-muted-foreground',
                                    (msg.sender === 'You' ||
                                      msg.sender === 'Tú') &&
                                      'text-right'
                                  )}
                                >
                                  {format(msg.timestamp, 'h:mm a')}
                                </span>
                              </div>
                            ))}
                            <div className='text-xs text-center'>{key}</div>
                          </Fragment>
                        ))}
                    </div>
                  </div>
                </div>
                <form
                  className='flex flex-none w-full gap-2'
                  onSubmit={handleSendMessage}
                >
                  <div className='flex items-center flex-1 gap-2 px-2 py-1 border rounded-md border-input focus-within:outline-none focus-within:ring-1 focus-within:ring-ring lg:gap-4'>
                    <div className='space-x-1'>
                      <Button
                        size='icon'
                        type='button'
                        variant='ghost'
                        className='h-8 rounded-md'
                      >
                        <IconPlus
                          size={20}
                          className='stroke-muted-foreground'
                        />
                      </Button>
                      <Button
                        size='icon'
                        type='button'
                        variant='ghost'
                        className='hidden h-8 rounded-md lg:inline-flex'
                      >
                        <IconPhotoPlus
                          size={20}
                          className='stroke-muted-foreground'
                        />
                      </Button>
                      <Button
                        size='icon'
                        type='button'
                        variant='ghost'
                        className='hidden h-8 rounded-md lg:inline-flex'
                      >
                        <IconPaperclip
                          size={20}
                          className='stroke-muted-foreground'
                        />
                      </Button>
                    </div>
                    <label className='flex-1'>
                      <span className='sr-only'>Caja de texto del chat</span>
                      <input
                        type='text'
                        placeholder='Escribe tu mensaje...'
                        className='w-full h-8 bg-inherit focus-visible:outline-none'
                        value={messageText}
                        onChange={(e) => setMessageText(e.target.value)}
                        disabled={isSending}
                      />
                    </label>
                    <Button
                      variant='ghost'
                      size='icon'
                      className='hidden sm:inline-flex'
                      type='submit'
                      disabled={isSending || !messageText.trim()}
                    >
                      <IconSend size={20} />
                    </Button>
                  </div>
                  <Button
                    className='h-full sm:hidden'
                    type='submit'
                    disabled={isSending || !messageText.trim()}
                  >
                    {isSending ? (
                      'Enviando...'
                    ) : (
                      <>
                        <IconSend size={18} /> Enviar
                      </>
                    )}
                  </Button>
                </form>
              </div>
            </div>
          ) : (
            <div
              className={cn(
                'absolute inset-0 left-full z-50 hidden w-full flex-1 flex-col justify-center rounded-md border bg-primary-foreground shadow-sm transition-all duration-200 sm:static sm:z-auto sm:flex'
              )}
            >
              <div className='flex flex-col items-center space-y-6'>
                <div className='flex items-center justify-center w-16 h-16 border-2 border-white rounded-full'>
                  <IconMessages className='w-8 h-8' />
                </div>
                <div className='space-y-2 text-center'>
                  <h1 className='text-xl font-semibold'>Tus mensajes</h1>
                  <p className='text-sm text-gray-400'>
                    Envía un mensaje para iniciar un chat.
                  </p>
                </div>
                <Button
                  className='px-6 text-white bg-blue-500 hover:bg-blue-600'
                  onClick={() => setCreateConversationDialog(true)}
                >
                  Enviar mensaje
                </Button>
              </div>
            </div>
          )}
        </section>
        <NewChat
          users={users}
          onOpenChange={setCreateConversationDialog}
          open={createConversationDialogOpened}
        />
      </Main>
    </>
  )
}
