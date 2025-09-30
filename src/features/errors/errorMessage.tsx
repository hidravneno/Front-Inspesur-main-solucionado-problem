import { useNavigate } from '@tanstack/react-router'
import { Button } from '@/components/ui/button'

interface ErrorMessageProps {
  message: string
}

export default function ErrorMessage({ message }: ErrorMessageProps) {
  const navigate = useNavigate()

  return (
    <div className='h-svh'>
      <div className='flex flex-col items-center justify-center w-full h-full gap-2 m-auto'>
        <h1 className='text-[7rem] font-bold leading-tight'>Error</h1>
        <span className='font-medium'>{message}</span>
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
