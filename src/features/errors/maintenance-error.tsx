import { Button } from '@/components/ui/button'

export default function MaintenanceError() {
  return (
    <div className='h-svh'>
      <div className='flex flex-col items-center justify-center w-full h-full gap-2 m-auto'>
        <h1 className='text-[7rem] font-bold leading-tight'>503</h1>
        <span className='font-medium'>¡El sitio está en mantenimiento!</span>
        <p className='text-center text-muted-foreground'>
          El sitio no está disponible en este momento. <br />
          Volveremos en línea en breve.
        </p>
        <div className='flex gap-4 mt-6'>
          <Button variant='outline'>Saber más</Button>
        </div>
      </div>
    </div>
  )
}
