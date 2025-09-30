import { Link } from '@tanstack/react-router'
import { getExpedienteByPages } from '@/data/expedientes'
import {
  Calendar,
  FileText,
  MoreHorizontal,
  Clock,
  DollarSign,
  BarChart3,
  ArrowUpRight,
  ArrowDownRight,
} from 'lucide-react'
import { useFetch } from '@/hooks/useFetch'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Spinner } from '@/components/ui/spinner'
import { Header } from '@/components/layout/header'
import { Main } from '@/components/layout/main'
import { ProfileDropdown } from '@/components/profile-dropdown'
import { Search } from '@/components/search'
import { ThemeSwitch } from '@/components/theme-switch'
import { Expediente } from '@/features/expedientes/components/formularios/schemas/expedientes/Expediente'
import ErrorMessage from '../errors/errorMessage'

export default function Dashboard() {
  const forceRefetch = false
  const pagination = {
    page: 1,
    pageSize: 10,
  }

  const {
    data: expedientesRecientes,
    loading,
    error,
  } = useFetch(
    getExpedienteByPages,
    pagination,
    'expedientes',
    forceRefetch
  ) as {
    data: Expediente[]
    loading: boolean
    error: string | null
  }

  const facturasPendientes = [
    {
      id: 'F-2023-042',
      cliente: 'Empresa ABC',
      importe: 1250.0,
      vencimiento: '2023-04-15',
      estado: 'Pendiente',
    },
    {
      id: 'F-2023-043',
      cliente: 'Corporación XYZ',
      importe: 3450.75,
      vencimiento: '2023-04-20',
      estado: 'Pendiente',
    },
    {
      id: 'F-2023-044',
      cliente: 'Industrias 123',
      importe: 875.5,
      vencimiento: '2023-04-25',
      estado: 'Pendiente',
    },
    {
      id: 'F-2023-045',
      cliente: 'Industrias 222',
      importe: 875.5,
      vencimiento: '2023-04-25',
      estado: 'Pendiente',
    },
  ]

  const proximasTareas = [
    {
      id: 'T-001',
      titulo: 'Reunión con cliente',
      fecha: '2023-04-10 10:00',
      cliente: 'Empresa ABC',
      responsable: 'Juan Pérez',
    },
    {
      id: 'T-002',
      titulo: 'Inspección de instalaciones',
      fecha: '2023-04-12 09:30',
      cliente: 'Corporación XYZ',
      responsable: 'Ana García',
    },
    {
      id: 'T-003',
      titulo: 'Entrega de documentación',
      fecha: '2023-04-15 16:00',
      cliente: 'Industrias 123',
      responsable: 'Carlos López',
    },
    {
      id: 'T-004',
      titulo: 'Capacitación interna',
      fecha: '2023-04-18 14:00',
      cliente: 'Equipo interno',
      responsable: 'María Fernández',
    },
  ]

  const estadisticas = [
    { titulo: 'Expedientes Activos', valor: 24, cambio: 8.5, positivo: true },
    { titulo: 'Facturas Pendientes', valor: 12, cambio: 2.3, positivo: false },
    { titulo: 'Clientes Nuevos', valor: 5, cambio: 12.5, positivo: true },
    { titulo: 'Tareas Pendientes', valor: 18, cambio: 5.2, positivo: false },
  ]

  if (loading) return <Spinner />
  if (error) return <ErrorMessage message={`Error: ${error}`} />

  return (
    <>
      {/* ===== Top Heading ===== */}
      <Header>
        {/* <TopNav links={topNav} /> */}
        <div className='flex items-center ml-auto space-x-4'>
          <Search />
          <ThemeSwitch />
          <ProfileDropdown />
        </div>
      </Header>

      {/* ===== Main ===== */}
      <Main>
        <div className='flex-1 overflow-auto'>
          <div className='flex flex-col space-y-6'>
            <div className='flex items-center justify-between'>
              <h1 className='text-3xl font-bold tracking-tight'>Dashboard</h1>
              <div className='flex items-center gap-2'>
                <Button variant='outline' size='sm'>
                  <Calendar className='w-4 h-4 mr-2' />
                  Marzo 2023
                </Button>
              </div>
            </div>

            {/* Tarjetas de estadísticas */}
            <div className='grid gap-4 md:grid-cols-2 lg:grid-cols-4'>
              {estadisticas.map((stat, i) => (
                <Card key={i}>
                  <CardHeader className='flex flex-row items-center justify-between pb-2 space-y-0'>
                    <CardTitle className='text-sm font-medium'>
                      {stat.titulo}
                    </CardTitle>
                    <div
                      className={`rounded-full p-1 ${
                        stat.positivo ? 'bg-green-100' : 'bg-red-100'
                      }`}
                    >
                      {stat.positivo ? (
                        <ArrowUpRight className={`h-4 w-4 text-green-600`} />
                      ) : (
                        <ArrowDownRight className={`h-4 w-4 text-red-600`} />
                      )}
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className='text-2xl font-bold'>{stat.valor}</div>
                    <p
                      className={`text-xs ${
                        stat.positivo ? 'text-green-600' : 'text-red-600'
                      }`}
                    >
                      {stat.positivo ? '+' : '-'}
                      {stat.cambio}% desde el mes pasado
                    </p>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Contenido principal */}
            <div className='grid gap-4 md:grid-cols-2 lg:grid-cols-7'>
              {/* Expedientes recientes */}
              <Card className='lg:col-span-4'>
                <CardHeader className='flex flex-row items-center justify-between'>
                  <div>
                    <CardTitle>Expedientes Recientes</CardTitle>
                    <CardDescription>
                      Últimos expedientes creados o modificados
                    </CardDescription>
                  </div>
                  <Button variant='outline' size='sm'>
                    <MoreHorizontal className='w-4 h-4' />
                  </Button>
                </CardHeader>
                <CardContent>
                  <div className='space-y-4'>
                    {expedientesRecientes.slice(0, 5).map((expediente) => (
                      <div
                        key={expediente.id}
                        className='flex items-center justify-between space-x-4'
                      >
                        <div className='flex items-center space-x-4'>
                          <div className='p-2 rounded-full bg-primary/10'>
                            <FileText className='w-4 h-4 text-primary' />
                          </div>
                          <div>
                            <p className='text-sm font-medium leading-none'>
                              {expediente.codigo}
                            </p>
                            <p className='text-sm text-muted-foreground'>
                              {expediente.nombreCliente}
                            </p>
                          </div>
                        </div>
                        <div className='flex items-center space-x-2'>
                          <Badge
                            variant={
                              expediente.estado === 'Completado'
                                ? 'outline'
                                : expediente.estado === 'En proceso'
                                  ? 'secondary'
                                  : 'default'
                            }
                          >
                            {expediente.estado}
                          </Badge>
                          <Button variant='ghost' size='icon'>
                            <MoreHorizontal className='w-4 h-4' />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
                <CardFooter>
                  <Link
                    to='/expedientes'
                    className='inline-flex items-center justify-center w-full h-10 px-4 py-2 text-sm font-medium transition-colors border rounded-md border-input bg-background ring-offset-background hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50'
                  >
                    Ver todos los expedientes
                  </Link>
                </CardFooter>
              </Card>

              {/* Próximas tareas */}
              <Card className='lg:col-span-3'>
                <CardHeader>
                  <CardTitle>Próximas Tareas</CardTitle>
                  <CardDescription>
                    Tareas y eventos programados
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className='space-y-4'>
                    {proximasTareas.map((tarea) => (
                      <div
                        key={tarea.id}
                        className='flex items-start space-x-4'
                      >
                        <div className='p-2 rounded-full bg-primary/10'>
                          <Clock className='w-4 h-4 text-primary' />
                        </div>
                        <div className='space-y-1'>
                          <p className='text-sm font-medium leading-none'>
                            {tarea.titulo}
                          </p>
                          <p className='text-xs text-muted-foreground'>
                            {tarea.fecha}
                          </p>
                          <p className='text-xs'>
                            {tarea.cliente} • {tarea.responsable}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
                <CardFooter>
                  <Link
                    to='/tareas'
                    className='inline-flex items-center justify-center w-full h-10 px-4 py-2 text-sm font-medium transition-colors border rounded-md border-input bg-background ring-offset-background hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50'
                  >
                    Ver lista de tareas
                  </Link>
                </CardFooter>
              </Card>

              {/* Facturas pendientes */}
              <Card className='lg:col-span-4'>
                <CardHeader>
                  <CardTitle>Facturas Pendientes</CardTitle>
                  <CardDescription>Facturas pendientes de pago</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className='space-y-4'>
                    {facturasPendientes.map((factura) => (
                      <div
                        key={factura.id}
                        className='flex items-center justify-between space-x-4'
                      >
                        <div className='flex items-center space-x-4'>
                          <div className='p-2 rounded-full bg-primary/10'>
                            <DollarSign className='w-4 h-4 text-primary' />
                          </div>
                          <div>
                            <p className='text-sm font-medium leading-none'>
                              {factura.id}
                            </p>
                            <p className='text-sm text-muted-foreground'>
                              {factura.cliente}
                            </p>
                          </div>
                        </div>
                        <div className='flex items-center space-x-4'>
                          <div className='text-right'>
                            <p className='text-sm font-medium'>
                              {factura.importe.toFixed(2)} €
                            </p>
                            <p className='text-xs text-muted-foreground'>
                              Vence: {factura.vencimiento}
                            </p>
                          </div>
                          <Button variant='ghost' size='icon'>
                            <MoreHorizontal className='w-4 h-4' />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
                <CardFooter>
                  <Link
                    // href="/facturas"
                    to='.'
                    className='inline-flex items-center justify-center w-full h-10 px-4 py-2 text-sm font-medium transition-colors border rounded-md border-input bg-background ring-offset-background hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50'
                  >
                    Ver todas las facturas
                  </Link>
                </CardFooter>
              </Card>

              {/* Gráfico de rendimiento */}
              <Card className='lg:col-span-3'>
                <CardHeader>
                  <CardTitle>Rendimiento</CardTitle>
                  <CardDescription>
                    Resumen de actividad mensual
                  </CardDescription>
                </CardHeader>
                <CardContent className='flex h-[250px] items-center justify-center'>
                  <div className='flex flex-col items-center justify-center text-center'>
                    <BarChart3 className='w-16 h-16 text-muted-foreground/50' />
                    <p className='mt-2 text-sm text-muted-foreground'>
                      Datos de rendimiento disponibles
                    </p>
                  </div>
                </CardContent>
                <CardFooter>
                  <Link
                    // href="/rendimiento"
                    to='.'
                    className='inline-flex items-center justify-center w-full h-10 px-4 py-2 text-sm font-medium transition-colors border rounded-md border-input bg-background ring-offset-background hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50'
                  >
                    Ver estadísticas detalladas
                  </Link>
                </CardFooter>
              </Card>
            </div>
          </div>
        </div>
      </Main>
    </>
  )
}
