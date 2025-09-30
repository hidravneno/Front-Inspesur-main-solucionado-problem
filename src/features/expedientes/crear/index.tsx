import { Link } from '@tanstack/react-router'
import { Card } from '@/components/ui/card'

export default function Crear() {
  return (
    <div className='flex justify-center pt-20'>
      <Card className='flex w-fit flex-col items-center justify-center space-x-4 p-4 shadow-md'>
        <h1 className='text-2xl font-bold'>
          Selecciona el tipo de Instalación:
        </h1>
        <div className='flex space-x-4 pt-14'>
          <Link
            to='/expedientes/crear/normal'
            className='flex items-center gap-2 rounded-md bg-green-400 p-2 text-sm text-black hover:bg-slate-100'
          >
            {`INSPECCION PERIÓDICA DE ASCENSORES V>0,15 m/s`}
          </Link>
          <Link
            to='/expedientes/crear/lenta'
            className='flex items-center gap-2 rounded-md bg-orange-400 p-2 text-sm text-black hover:bg-slate-100'
          >
            {`INSPECCION PERIÓDICA DE ASCENSORES V≤0,15 m/s`}
          </Link>
        </div>
      </Card>
    </div>
  )
}
