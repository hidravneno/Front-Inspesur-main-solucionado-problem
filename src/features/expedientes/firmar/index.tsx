import { Suspense, useState, useRef, useEffect } from 'react'
import { useSearch } from '@tanstack/react-router'
import { useNavigate, useRouter } from '@tanstack/react-router'
import {
  createDocumentosAdjuntosByExpedienteId,
  firmarExpediente,
  getExpedienteById,
} from '@/data/expedientes'
import { CheckCircle, FileText, Download, AlertCircle } from 'lucide-react'
import { toast } from '@/hooks/use-toast'
import { useFetch } from '@/hooks/useFetch'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Spinner } from '@/components/ui/spinner'
import { Toaster } from '@/components/ui/toaster'
import { Header } from '@/components/layout/header'
import { Main } from '@/components/layout/main'
import { ProfileDropdown } from '@/components/profile-dropdown'
import { Search } from '@/components/search'
import { ThemeSwitch } from '@/components/theme-switch'
import ErrorMessage from '@/features/errors/errorMessage'
import type { Expediente } from '@/features/expedientes/components/formularios/schemas/expedientes/Expediente'
import { formatDate, generatePDF } from '@/features/expedientes/utils/generatePDF'
import { PdfAttachment } from './components/PdfAttachment'
import { PdfContent } from './components/PdfContent'

type CloudinaryDocument = { nombre: string; url: string; tipo: string }

export default function Firmar() {
  return (
    <Suspense fallback={<Spinner />}>
      <FirmarForm />
    </Suspense>
  )
}

function FirmarForm() {
  const { id } = useSearch({ from: '/_authenticated/expedientes/firmar' })
  const navigate = useNavigate()
  const { history } = useRouter()
  const pdfRef = useRef<HTMLDivElement>(null)
  const [pdfHeight, setPdfHeight] = useState<number | null>(null)
  const [signing, setSigning] = useState(false)
  const [signed, setSigned] = useState(false)
  const [cloudinaryUrls, setCloudinaryUrls] = useState<CloudinaryDocument[]>([])
  const [existingFiles, setExistingFiles] = useState<CloudinaryDocument[]>([])

  // Calcular altura del PDF para renderizado
  useEffect(() => {
    if (pdfRef.current) {
      setPdfHeight(pdfRef.current.scrollHeight)
    }
  }, [])

  const { data, loading, error }: { data: Expediente | null; loading: boolean; error: string | null } =
    useFetch(getExpedienteById, id, id)

  // Inicializar documentos existentes
  useEffect(() => {
    setExistingFiles(data?.documentosAdjuntos ?? [])
  }, [data?.documentosAdjuntos])

  if (loading) return <Spinner />
  if (error) return <ErrorMessage message={`Error: ${error}`} />
  if (!data) return <ErrorMessage message='Error: No se encontraron datos' />

  const missingDataMessages = [
    {
      condition: !data.instalacion?.resultadoInspeccion,
      message: 'Faltan datos: Resultado de la inspección no disponible',
    },
    {
      condition: !data.instalacion?.ascensor,
      message: 'Faltan datos: Información del ascensor no disponible',
    },
    {
      condition: !data.instalacion?.caracteristicasTecnicas,
      message: 'Faltan datos: Características técnicas no disponibles',
    },
  ]

  const missingData = missingDataMessages.find((item) => item.condition)

  if (missingData) {
    return (
      <>
        <Header>
          <Search />
          <div className='flex items-center gap-4 ml-auto'>
            <ThemeSwitch />
            <ProfileDropdown />
          </div>
        </Header>
        <div className='flex flex-col items-center justify-center gap-4 p-6 pt-40 text-center'>
          <div className='p-4 border border-red-200 rounded-lg bg-red-50'>
            <p className='text-lg font-semibold text-red-600'>{missingData.message}</p>
          </div>
          <div className='flex gap-4'>
            <Button variant='outline' onClick={() => history.go(-1)}>
              Volver atrás
            </Button>
            <Button variant='default' onClick={() => navigate({ to: '/' })}>
              Ir al inicio
            </Button>
          </div>
        </div>
      </>
    )
  }

  const handleSign = async () => {
    setSigning(true)
    try {
      if (cloudinaryUrls.length === 0) {
        toast({
          variant: 'destructive',
          title: 'Error',
          description: 'No hay archivos PDF subidos. Por favor, suba los archivos primero.',
          className: 'border border-red-800 shadow-lg w-fit mx-auto',
          duration: 3000,
        })
        setSigning(false)
        return
      }

      const response = await createDocumentosAdjuntosByExpedienteId(data.id, cloudinaryUrls)
      if (response.error) {
        toast({
          variant: 'destructive',
          title: 'Error',
          description: `Error al guardar los archivos adjuntos. ${response.error}`,
          className: 'border border-red-800 shadow-lg w-fit mx-auto',
          duration: 3000,
        })
        setSigning(false)
        return
      }

      await generatePDF(data)

      const firmarResponse = await firmarExpediente(data.id)
      if (firmarResponse.error) {
        toast({
          variant: 'destructive',
          title: 'Error',
          description: `Error al firmar el expediente. ${firmarResponse.error}`,
          className: 'border border-red-800 shadow-lg w-fit mx-auto',
          duration: 3000,
        })
        setSigning(false)
        return
      }

      setSigned(true)

      // Actualizar sessionStorage
      if (data.id) {
        const storedData = JSON.parse(sessionStorage.getItem(data.id) || '{}')
        sessionStorage.setItem(
          data.id,
          JSON.stringify({ ...storedData, firmado: true, documentosAdjuntos: cloudinaryUrls })
        )
      }
      setExistingFiles(cloudinaryUrls)
    } catch (err) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Error inesperado al firmar el expediente.',
        className: 'border border-red-800 shadow-lg w-fit mx-auto',
        duration: 3000,
      })
      console.error('Error generating PDF:', err)
    } finally {
      setSigning(false)
    }
  }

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
        <Card className='w-full'>
          <CardHeader>
            <CardTitle className='text-xl md:text-2xl'>
              Firma de Expediente: {data.codigo || data.id.substring(0, 8)}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className='grid gap-4 md:gap-6'>
              {signed && (
                <Alert className='border-green-200 bg-green-50'>
                  <CheckCircle className='w-4 h-4 text-green-600' />
                  <AlertTitle>Documento firmado correctamente</AlertTitle>
                  <AlertDescription>
                    El expediente ha sido firmado y registrado en el sistema. Se ha descargado una copia en PDF.
                  </AlertDescription>
                </Alert>
              )}

              {/* PDF Preview */}
              <div className='overflow-hidden border rounded-lg bg-gray-50'>
                <div className='flex flex-col items-start justify-between p-4 bg-gray-100 border-b md:flex-row md:items-center'>
                  <div className='flex items-center gap-2'>
		  <FileText className='w-5 h-5 text-gray-600' />
		  <div className="flex flex-col">
		    <span className='font-medium'>
		      Expediente: {data.codigo || data.codExpOriginal || data.id.substring(0, 8)}
		    </span>
		    <span className='text-xs text-gray-500'>
		      ID: {data.id}
		    </span>
		  </div>
		</div>

                  <span className='mt-2 text-sm text-gray-500 md:mt-0'>{formatDate(data.createdAt)}</span>
                </div>

                <div className='relative aspect-[3/4] w-full overflow-auto border-b bg-white'>
                  <div
                    ref={pdfRef}
                    className='absolute inset-0 p-4 bg-white md:p-8'
                    style={{ minHeight: '100%', height: pdfHeight ? `${pdfHeight}px` : 'auto' }}
                  >
                    <PdfContent data={data} signed={data.firmado || signed} />
                  </div>
                </div>
              </div>

              <div className='p-4 border rounded-lg bg-gray-50'>
                <h3 className='mb-2 text-lg font-medium'>Información del expediente</h3>
                <div className='grid grid-cols-1 gap-y-4 md:grid-cols-2 md:gap-x-6'>
                  <div>
                    <dt className='text-gray-500'>Código:</dt>
                    <dd>{data.codigo || data.codExpOriginal || 'N/A'}</dd>
                  </div>
                  <div>
                    <dt className='text-gray-500'>Estado:</dt>
                    <dd className='flex items-center gap-1'>
                      {data.firmado || signed ? (
                        <>
                          <CheckCircle className='w-3 h-3 text-green-600' />
                          <span>Firmado</span>
                        </>
                      ) : (
                        <>
                          <AlertCircle className='w-3 h-3 text-amber-600' />
                          <span>{data.estado || 'Pendiente de firma'}</span>
                        </>
                      )}
                    </dd>
                  </div>
                  <div>
                    <dt className='text-gray-500'>Fecha de creación:</dt>
                    <dd>{formatDate(data.createdAt)}</dd>
                  </div>
                  <div>
                    <dt className='text-gray-500'>Tipo de ascensor:</dt>
                    <dd>
                      {data.tipoAscensor
                        ? data.tipoAscensor === 'lenta'
                          ? 'Velocidad lenta'
                          : 'Velocidad normal'
                        : 'No especificado'}
                    </dd>
                  </div>
                  <div>
                    <dt className='text-gray-500'>Versión:</dt>
                    <dd>{data.version || 1}</dd>
                  </div>
                  <div>
                    <dt
                      className={`${
                        data.instalacion?.resultadoInspeccion?.resultadoInspeccion === 'favorable'
                          ? 'text-green-600'
                          : 'text-red-600'
                      } font-medium`}
                    >
                      Resultado:
                    </dt>
                    <dd>
                      {data.instalacion?.resultadoInspeccion?.resultadoInspeccion
                        ? data.instalacion.resultadoInspeccion.resultadoInspeccion.charAt(0).toUpperCase() +
                          data.instalacion.resultadoInspeccion.resultadoInspeccion.slice(1)
                        : 'No disponible'}
                    </dd>
                  </div>
                </div>
              </div>

              <PdfAttachment
                isSigned={data.firmado || signed}
                existingFiles={existingFiles}
                setCloudinaryUrls={setCloudinaryUrls}
                maxFiles={5}
                maxSizeMB={5}
                expedienteId={data.id}
                expedienteCodigo={data.codigo ?? data.codExpOriginal ?? undefined}
                fecha={
                  data.datosExpediente?.sesionesTrabajoManuales?.fechaInicio
                    ? data.datosExpediente.sesionesTrabajoManuales.fechaInicio.toString()
                    : undefined
                }
                ubicacion={data.datosExpediente?.sesionesTrabajoManuales?.direccionInicio ?? undefined}
              />
            </div>
          </CardContent>

          <CardFooter className='flex flex-col justify-between gap-4 p-6 border-t md:flex-row'>
            <Button variant='outline' className='w-full md:w-auto' onClick={() => history.go(-1)}>
              Volver
            </Button>
            <Button
              onClick={handleSign}
              disabled={signing || signed || data.firmado}
              className={`w-full md:w-auto ${signed || data.firmado ? 'bg-green-600 hover:bg-green-700' : ''}`}
            >
              {signing ? (
                <>
                  <Spinner className='w-4 h-4 mr-2' />
                  Firmando...
                </>
              ) : signed || data.firmado ? (
                <>
                  <CheckCircle className='w-4 h-4 mr-2' />
                  Firmado
                </>
              ) : (
                <>
                  <Download className='w-4 h-4 mr-2' />
                  Firmar y descargar
                </>
              )}
            </Button>
          </CardFooter>
        </Card>
      </Main>
      <Toaster />
    </>
  )
}

