import { Link } from '@tanstack/react-router'
import { UserCircle } from 'lucide-react'

export const Header = () => {
  return (
    <header className='sticky top-0 z-50 w-full border-b bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/60'>
      <div className='container flex items-center justify-between h-16'>
        <div className='flex items-center gap-2'>
          <a href='#top' className='flex items-center gap-2'>
            <img
              src='/images/logo-rounded.webp'
              alt='INSPESUR Logo'
              className='w-10 h-10'
            />
            <span className='text-xl font-bold tracking-tight'>INSPESUR</span>
          </a>
        </div>
        <nav className='hidden gap-6 md:flex'>
          <a
            href='#servicios'
            className='text-sm font-medium transition-colors hover:text-sage-700'
          >
            Servicios
          </a>
          <a
            href='#beneficios'
            className='text-sm font-medium transition-colors hover:text-sage-700'
          >
            Beneficios
          </a>
          <a
            href='#proceso'
            className='text-sm font-medium transition-colors hover:text-sage-700'
          >
            Proceso
          </a>
          <a
            href='#contacto'
            className='text-sm font-medium transition-colors hover:text-sage-700'
          >
            Contacto
          </a>
        </nav>
        <div className='flex items-center gap-4'>
          <Link
            to='/landing/solicitud'
            className='items-center hidden px-2 py-1 text-sm text-white rounded-md custom:flex bg-sage-600 hover:bg-sage-700 md:px-3 md:py-1 md:text-base'
          >
            Solicitar Inspección
          </Link>
          <Link
            to='/landing/solicitud'
            className='flex items-center px-2 py-1 text-sm text-white rounded-md custom:hidden bg-sage-600 hover:bg-sage-700 md:px-3 md:py-1 md:text-base'
          >
            Inspección
          </Link>
          <Link
            to='/login'
            className='flex items-center rounded-md bg-sage-600 px-2 py-[6px] text-sm text-white hover:bg-sage-700 md:px-3 md:py-2 md:text-base'
          >
            <UserCircle className='w-4 h-4' />
          </Link>
        </div>
      </div>
    </header>
  )
}
