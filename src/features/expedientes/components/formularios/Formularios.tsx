import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Spinner } from '@/components/ui/spinner'
import { Header } from '@/components/layout/header'
import { Main } from '@/components/layout/main'
import { ProfileDropdown } from '@/components/profile-dropdown'
import { Search } from '@/components/search'
import { ThemeSwitch } from '@/components/theme-switch'
import { FormularioCliente } from '@/features/expedientes/components/formularios/FormularioCliente'
import { FormularioDatosExpediente } from '@/features/expedientes/components/formularios/FormularioDatosExpediente'
import { FormularioInstalacion } from '@/features/expedientes/components/formularios/FormularioInstalacion'
import { FormularioTomaDeDatos } from '@/features/expedientes/components/formularios/FormularioTomaDeDatos' // 👈 solo este import, el correcto
import {
  Cliente,
  clienteDefaultValues,
} from '@/features/expedientes/components/formularios/schemas/clientes/Cliente'
import {
  DatosExpediente,
  datosExpedienteDefaultValues,
} from '@/features/expedientes/components/formularios/schemas/datosExpediente/DatosExpediente'
import { Expediente } from '@/features/expedientes/components/formularios/schemas/expedientes/Expediente'
import {
  Instalacion,
  instalacionDefaultValues,
} from '@/features/expedientes/components/formularios/schemas/instalacion/Instalacion'
import {
  TomaDatos,
  tomaDatosdefaultValues,
} from '@/features/expedientes/components/formularios/schemas/tomaDatos/TomaDeDatos'
import { Timer } from '@/features/expedientes/components/formularios/utils/Timer'
import { getLatitudxLongitud } from '@/features/expedientes/components/formularios/utils/get-latitud-y-longitud'

export default function Formularios({
  data,
  isEditing,
  isCreating,
}: {
  data: Expediente | null
  isEditing: boolean
  isCreating: boolean
}) {
  const [activeForm, setActiveForm] = useState<string | null>(null)
  const [formData, setFormData] = useState({
    cliente: clienteDefaultValues as Cliente,
    datosExpediente: datosExpedienteDefaultValues as DatosExpediente,
    instalacion: instalacionDefaultValues as Instalacion,
    tomaDatos: tomaDatosdefaultValues as TomaDatos,
  })
  const [onStartTime, setOnStartTime] = useState<number | null>(null)
  const [onEndTime, setOnEndTime] = useState<number | null>(null)

  useEffect(() => {
    if (data) {
      setFormData((prevFormData) => ({
        cliente: data.cliente || prevFormData.cliente,
        datosExpediente: data.datosExpediente || prevFormData.datosExpediente,
        instalacion: data.instalacion || prevFormData.instalacion,
        tomaDatos: data.tomaDatos || prevFormData.tomaDatos,
      }))
    }
  }, [data])

  useEffect(() => {
    if (
      isCreating &&
      !formData.datosExpediente.sesionesTrabajoManuales?.direccionInicio
    ) {
      async function setDireccionInicio() {
        const direccion = await getLatitudxLongitud()
        setFormData((prevFormData) => ({
          ...prevFormData,
          datosExpediente: {
            ...prevFormData.datosExpediente,
            sesionesTrabajoManuales: {
              ...prevFormData.datosExpediente.sesionesTrabajoManuales,
              direccionInicio: direccion,
            },
          },
        }))
      }
      setDireccionInicio()
    }
  }, [isCreating, formData.datosExpediente.sesionesTrabajoManuales])

  const handleFormChange = (
    formName: string,
    updatedData: Cliente | DatosExpediente | Instalacion | TomaDatos
  ) => {
    console.log('Formulario actualizado:', formName, updatedData)
    setFormData((prevFormData) => ({
      ...prevFormData,
      [formName]: updatedData,
    }))
    if (data?.id) {
      const storedData = JSON.parse(sessionStorage.getItem(data.id) || '{}')
      sessionStorage.setItem(
        data.id,
        JSON.stringify({
          ...storedData,
          [formName]: updatedData,
        })
      )
    }
  }

  const renderForm = () => {
    switch (activeForm) {
      case 'cliente':
        return (
          <FormularioCliente
            isEditing={isEditing}
            isCreating={isCreating}
            data={formData.cliente}
            expedienteId={data?.id}
            onChange={(formData: Cliente) =>
              handleFormChange('cliente', formData)
            }
          />
        )
      case 'expediente':
        return (
          <FormularioDatosExpediente
            isEditing={isEditing}
            isCreating={isCreating}
            data={formData.datosExpediente}
            expedienteId={data?.id}
            onStartTime={onStartTime}
            onEndTime={onEndTime}
            tiempo={data?.tiempo}
            onChange={(formData: DatosExpediente) =>
              handleFormChange('datosExpediente', formData)
            }
          />
        )
      case 'instalacion':
        return (
          <FormularioInstalacion
            isEditing={isEditing}
            isCreating={isCreating}
            data={formData.instalacion}
            expedienteId={data?.id}
            tipoAscensor={data?.tipoAscensor}
            onChange={(formData: Instalacion) =>
              handleFormChange('instalacion', formData)
            }
          />
        )
      case 'tomaDatos': {
	  // normalizamos sesionesTrabajoManuales: convertimos `null` a `undefined`
	  const rawSessions = formData.datosExpediente.sesionesTrabajoManuales

	  const sesionesTrabajoManuales =
	    rawSessions
	      ? {
		  fechaInicio: rawSessions.fechaInicio ?? undefined,
		  fechaFinal: rawSessions.fechaFinal ?? undefined,
		  direccionInicio: rawSessions.direccionInicio ?? undefined,
		  direccionFinal: rawSessions.direccionFinal ?? undefined,
		}
	      : undefined

	  return (
	    <FormularioTomaDeDatos
	      isEditing={isEditing}
	      isCreating={isCreating}
	      data={formData.tomaDatos}
	      expedienteId={data?.id}
	      // PASAMOS el código del expediente (fallback a codExpOriginal si lo tienes)
	      expedienteCodigo={data?.codigo ?? data?.codExpOriginal ?? undefined}
	      // pasamos sesionesTrabajoManuales normalizadas para evitar null en los campos numéricos
	      sesionesTrabajoManuales={sesionesTrabajoManuales}
	      tipoAscensor={data?.tipoAscensor}
	      onChange={(formData: TomaDatos) =>
		handleFormChange('tomaDatos', formData)
	      }
	    />
	  )
	}


      default:
        return (
          <FormularioCliente
            isEditing={isEditing}
            isCreating={isCreating}
            data={formData.cliente}
            expedienteId={data?.id}
            onChange={(formData: Cliente) =>
              handleFormChange('cliente', formData)
            }
          />
        )
    }
  }

  if (isCreating === undefined || isEditing === undefined) return <Spinner />

  return (
    <>
      <Header>
        <Search />
        <div className='flex items-center gap-4 ml-auto'>
          <ThemeSwitch />
          <ProfileDropdown />
        </div>
      </Header>

      <Main>
        <div className='text-4xl text-center'>
          <div className='flex flex-col items-center px-6 mb-4 bg-white border-2 rounded-xl border-slate-100 dark:bg-slate-800 sm:flex-row'>
            <h1 className='flex-1 py-3 text-xl font-bold text-center text-black dark:text-white sm:text-left'>
              {data?.codigo && data?.codigo !== 'NA'
                ? data.codigo
                : 'Nuevo expediente'}
            </h1>
            {isCreating && data && (
              <Timer
                data={data}
                setOnStartTime={setOnStartTime}
                setOnEndTime={setOnEndTime}
              />
            )}
          </div>
          <div className='flex flex-row justify-center w-full gap-x-4'>
            <Button className='w-full' onClick={() => setActiveForm('cliente')}>
              Cliente
            </Button>
            <Button
              className='w-full'
              onClick={() => setActiveForm('expediente')}
            >
              <span className='sm:hidden'>Exp.</span>
              <span className='hidden sm:inline'>Expediente</span>
            </Button>
            <Button
              className='w-full'
              onClick={() => setActiveForm('instalacion')}
            >
              <span className='sm:hidden'>Inst.</span>
              <span className='hidden sm:inline'>Instalación</span>
            </Button>
            <Button
              className='w-full'
              onClick={() => setActiveForm('tomaDatos')}
            >
              <span className='sm:hidden'>T. Datos</span>
              <span className='hidden sm:inline'>Toma de Datos</span>
            </Button>
          </div>
          {renderForm()}
        </div>
      </Main>
    </>
  )
}

