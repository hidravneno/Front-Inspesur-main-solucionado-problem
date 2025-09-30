import { useEffect, useState } from 'react'
import { getClientesByPages } from '@/data/clientes'
import { useFetch } from '@/hooks/useFetch'
import { Header } from '@/components/layout/header'
import { Main } from '@/components/layout/main'
import { ProfileDropdown } from '@/components/profile-dropdown'
import { Search } from '@/components/search'
import { ThemeSwitch } from '@/components/theme-switch'
import ErrorMessage from '../errors/errorMessage'
import { columns } from './components/users-columns'
import { UsersDialogs } from './components/users-dialogs'
import { UsersPrimaryButtons } from './components/users-primary-buttons'
import { UsersTable } from './components/users-table'
import UsersProvider from './context/users-context'
import { mapClientesToUsers } from './data/users'

// TODO: Hay que hacer la paginacion, hacer el forceRefetch cuando se crea o borra un cliente, hay que cambiar el idioma, etc
export default function Users() {
  // const [forceRefetch, setForceRefetch] = useState(false)
  const forceRefetch = false
  // const [pagination, setPagination] = useState({
  //   page: 1,
  //   pageSize: 10,
  // })
  const pagination = {
    page: 1,
    pageSize: 10,
  }
  const {
    data: clientesData,
    loading,
    error,
  } = useFetch(getClientesByPages, pagination, 'clientes', forceRefetch)

  const [users, setUsers] = useState<
    {
      id: string
      firstName: string
      lastName: string
      username: string
      email: string
      phoneNumber: string
      status: string
      role: string
      updatedAt: Date
      nifCliente: string
      direccion: string
      poblacion: string
      provincia: string
      codigoPostal: number
    }[]
  >([])

  useEffect(() => {
    if (clientesData && Array.isArray(clientesData)) {
      try {
        const mappedUsers = mapClientesToUsers(clientesData).map((user) => ({
          ...user,
          direccion: user.direccion ?? '',
          poblacion: user.poblacion ?? '',
          provincia: user.provincia ?? '',
          codigoPostal: user.codigoPostal ?? 0,
        }))
        setUsers(mappedUsers)
      } catch (_error) {
        // En caso de error, establecer un array vacío
        setUsers([])
      }
    } else {
      setUsers([])
    }
  }, [clientesData])

  // const handlePageChange = async (newPage: number) => {
  //   setPagination((prev) => ({ ...prev, page: newPage }))
  // }

  // const handlePageSizeChange = (newPageSize: number) => {
  //   setPagination({ page: 1, pageSize: newPageSize })
  // }

  if (error) return <ErrorMessage message={`Error: ${error}`} />

  return (
    <UsersProvider>
      <Header fixed>
        <Search />
        <div className='flex items-center ml-auto space-x-4'>
          <ThemeSwitch />
          <ProfileDropdown />
        </div>
      </Header>

      <Main>
        <div className='flex flex-wrap items-center justify-between mb-2 space-y-2'>
          <div>
            <h2 className='text-2xl font-bold tracking-tight'>User List</h2>
            <p className='text-muted-foreground'>
              {loading
                ? 'Cargando usuarios...'
                : error
                  ? 'Error al cargar usuarios'
                  : 'Manage your users and their roles here.'}
            </p>
          </div>
          <UsersPrimaryButtons />
        </div>
        <UsersTable
          data={users}
          columns={columns}
          // pagination={{
          //   page: pagination.page,
          //   pageSize: pagination.pageSize,
          //   onPageChange: handlePageChange,
          //   onPageSizeChange: handlePageSizeChange,
          // }}
          // loading={loading}
        />
      </Main>

      <UsersDialogs />
    </UsersProvider>
  )
}
