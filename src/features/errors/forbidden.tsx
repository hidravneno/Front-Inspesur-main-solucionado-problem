import { useNavigate, useRouter } from '@tanstack/react-router'
import { Button } from '@/components/ui/button'

export default function ForbiddenError() {
  const navigate = useNavigate()
  const { history } = useRouter()
  return (
    <div className='h-svh'>
      <div className='flex flex-col items-center justify-center w-full h-full gap-2 m-auto'>
        <h1 className='text-[7rem] font-bold leading-tight'>403</h1>
        <span className='font-medium'>Acceso prohibido</span>
        <p className='text-center text-muted-foreground'>
          No tienes los permisos necesarios <br />
          para ver este recurso.
        </p>
        <div className='flex gap-4 mt-6'>
          <Button variant='outline' onClick={() => history.go(-1)}>
            Regresar
          </Button>
          <Button onClick={() => navigate({ to: '/' })}>
            Volver al inicio
          </Button>
        </div>
      </div>
    </div>
  )
}
