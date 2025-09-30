import { useState, useRef, useEffect } from 'react'
import { saveExpediente } from '@/data/expedientes'
import NumberFlow, { NumberFlowGroup } from '@number-flow/react'
import { Play, Square as Stop, Minus } from 'lucide-react'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
import { Expediente, ExpedienteSave } from '../schemas/expedientes/Expediente'
import { getLatitudxLongitud } from './get-latitud-y-longitud'

function Countdown({ seconds }: { seconds: number }) {
  const hh = Math.floor(seconds / 3600)
  const mm = Math.floor((seconds % 3600) / 60)
  const ss = seconds % 60
  return (
    <NumberFlowGroup>
      <div
        style={
          {
            fontVariantNumeric: 'tabular-nums',
            '--number-flow-char-height': '0.85em',
          } as React.CSSProperties
        }
        className='flex items-baseline text-3xl font-semibold'
      >
        <NumberFlow trend={1} value={hh} format={{ minimumIntegerDigits: 2 }} />
        <NumberFlow
          prefix=':'
          trend={1}
          value={mm}
          digits={{ 1: { max: 5 } }}
          format={{ minimumIntegerDigits: 2 }}
        />
        <NumberFlow
          prefix=':'
          trend={1}
          value={ss}
          digits={{ 1: { max: 5 } }}
          format={{ minimumIntegerDigits: 2 }}
        />
      </div>
    </NumberFlowGroup>
  )
}

function saveTime({
  tipoAscensor,
  tiempo,
  field,
}: {
  tipoAscensor: string | undefined
  tiempo: number
  field: string
}) {
  if (typeof window !== 'undefined' && typeof sessionStorage !== 'undefined') {
    const expediente = sessionStorage.getItem(`expediente-${tipoAscensor}`)
    if (expediente) {
      const updatedExpediente = {
        ...JSON.parse(expediente),
        [field]: tiempo,
      }
      sessionStorage.setItem(
        `expediente-${tipoAscensor}`,
        JSON.stringify(updatedExpediente)
      )
    }
  }
}

function useTimer({
  tipoAscensor,
  startTime,
}: {
  tipoAscensor: string | undefined
  startTime: number
}) {
  const [isRunning, setIsRunning] = useState(false)
  const [elapsedTime, setElapsedTime] = useState(
    startTime ? Math.floor((Date.now() - startTime) / 1000) : 0
  )
  const startTimeRef = useRef<number | null>(startTime ? startTime : null)
  const intervalRef = useRef<NodeJS.Timeout | null>(null)

  useEffect(() => {
    if (isRunning) {
      if (startTimeRef.current === null) {
        startTimeRef.current = Date.now() - elapsedTime * 1000
        saveTime({
          tipoAscensor,
          tiempo: startTimeRef.current,
          field: 'startTime',
        })
      }
      intervalRef.current = setInterval(() => {
        setElapsedTime(
          Math.floor((Date.now() - (startTimeRef.current || Date.now())) / 1000)
        )
      }, 1000)
    } else {
      if (intervalRef.current) clearInterval(intervalRef.current)
      intervalRef.current = null
    }

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current)
    }
  }, [isRunning, elapsedTime, tipoAscensor])

  return { isRunning, elapsedTime, setIsRunning }
}

export const Timer = ({
  data,
  setOnStartTime,
  setOnEndTime,
}: {
  data: Expediente
  setOnStartTime: React.Dispatch<React.SetStateAction<number | null>>
  setOnEndTime: React.Dispatch<React.SetStateAction<number | null>>
}) => {
  const { id, tipoAscensor } = data
  const [isStopped, setIsStopped] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const storedExpediente =
    typeof window !== 'undefined' && typeof sessionStorage !== 'undefined'
      ? sessionStorage.getItem(`expediente-${tipoAscensor}`)
      : null
  const startTime = storedExpediente
    ? JSON.parse(storedExpediente).startTime
    : null
  const { isRunning, elapsedTime, setIsRunning } = useTimer({
    tipoAscensor,
    startTime,
  })

  const handlerIniciar = () => {
    setIsRunning(true)
    setOnStartTime(Date.now())
  }

  // TODO: Sacar la funcion de guardar al componente padre (Formulario)
  const handlerFinalizar = async () => {
    setOnEndTime(Date.now())
    setIsRunning(false)
    setIsStopped(true)

    if (elapsedTime === null) return

    const timerToSave = {
      id,
      tipoAscensor,
      tiempo: elapsedTime,
      visitas: 0,
      version: 0,
      coords: await getLatitudxLongitud(),
    }

    try {
      const response = await saveExpediente(timerToSave as ExpedienteSave)

      if (response.result) {
        sessionStorage.clear()
      }

      window.location.href = '/expedientes'
    } catch (error: any) {
      const errorMessage =
        error.message === 'Cliente is required'
          ? 'Debes crear primero el formulario de Cliente.'
          : error.message === 'Datos expediente is required'
            ? 'Debes crear primero el formulario de Datos del expediente.'
            : error.message === 'Instalacion is required'
              ? 'Debes crear primero el formulario de Instalación.'
              : error.message === 'Toma datos is required'
                ? 'Debes crear primero el formulario de Toma de datos.'
                : 'Ha ocurrido un error al guardar el expediente.'
      setErrorMessage(errorMessage)
      setIsRunning(true)
      setIsStopped(false)
    }
  }

  return (
    <div className='flex flex-1 flex-row items-center justify-center space-x-2 sm:justify-end'>
      <div className='flex items-center py-1 text-xl'>
        <Countdown seconds={elapsedTime} />
      </div>
      <div className='flex flex-row items-center space-x-2'>
        <Minus />
      </div>
      <Button
        onClick={handlerIniciar}
        disabled={isRunning || isStopped}
        size='icon'
        className='bg-green-500 hover:bg-green-600 disabled:bg-green-300'
      >
        <Play className='h-4 w-4' />
      </Button>
      <AlertDialog>
        <AlertDialogTrigger asChild onClick={() => setIsRunning(false)}>
          <Button
            size='icon'
            className='bg-red-500 hover:bg-red-600'
            disabled={isStopped}
          >
            <Stop className='h-4 w-4' />
          </Button>
        </AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              Estás seguro de terminar la inspección?
            </AlertDialogTitle>
            <AlertDialogDescription>
              Esta acción no se puede deshacer. Esto guardará permanentemente
              los datos del tiempo de inspección en el servidor.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setIsRunning(true)}>
              Cancelar
            </AlertDialogCancel>
            <AlertDialogAction onClick={handlerFinalizar}>
              Aceptar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      <AlertDialog
        open={!!errorMessage}
        onOpenChange={(open) => {
          if (!open) setErrorMessage(null)
        }}
      >
        <AlertDialogContent className='border-2 border-red-300'>
          <AlertDialogHeader>
            <AlertDialogTitle className='text-red-500'>Error</AlertDialogTitle>
            <AlertDialogDescription>{errorMessage}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogAction onClick={() => setErrorMessage(null)}>
              Cerrar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
