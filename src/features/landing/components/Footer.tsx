import { Link } from '@tanstack/react-router'

export const Footer = () => {
  return (
    <footer className='py-10 text-sm text-center text-gray-400 bg-gray-900'>
      <div className='container mx-auto'>
        <div className='flex flex-col items-center justify-center space-y-4'>
          <div className='flex flex-wrap items-center justify-center gap-4'>
            <Link
              to='/landing'
              hash='top'
              className='text-gray-300 transition-colors hover:text-white hover:underline'
            >
              Inicio
            </Link>
            <Link
              to='/landing/politica-de-calidad'
              hash='top'
              className='text-gray-300 transition-colors hover:text-white hover:underline'
            >
              Política de Calidad
            </Link>
            <Link
              to='/landing/solicitud'
              hash='top'
              className='text-gray-300 transition-colors hover:text-white hover:underline'
            >
              Solicitar Inspección
            </Link>
          </div>
          <p>
            © {new Date().getFullYear()} INSPESUR - Inspecciones del Sur. Todos
            los derechos reservados.
          </p>
        </div>
      </div>
    </footer>
  )
}
