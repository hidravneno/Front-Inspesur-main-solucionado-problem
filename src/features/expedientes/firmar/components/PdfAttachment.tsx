import {
  useState,
  useRef,
  useCallback,
  forwardRef,
  useImperativeHandle,
  type ChangeEvent,
  type DragEvent,
} from 'react'
import { FileText, Upload, X, CheckCircle, AlertCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progressbar'
import { UploadTomaDatos } from '@/features/expedientes/components/formularios/utils/UploadTomaDatos'

export interface PdfFile {
  id: string
  file: File
  url: string
  status: 'idle' | 'uploading' | 'success' | 'error'
  progress: number
  cloudinaryUrl?: string
}

export interface CloudinaryDocument {
  nombre: string
  url: string
  tipo: string
}

interface PdfAttachmentProps {
  isSigned: boolean
  onFilesChange?: (files: PdfFile[]) => void
  setCloudinaryUrls?: (
    urls: CloudinaryDocument[] | ((prev: CloudinaryDocument[]) => CloudinaryDocument[])
  ) => void
  existingFiles?: CloudinaryDocument[]
  maxFiles?: number
  maxSizeMB?: number
  expedienteId: string
  expedienteCodigo?: string
  fecha?: string
  ubicacion?: string
}

export interface PdfAttachmentRef {
  getCloudinaryUrls: () => CloudinaryDocument[]
  uploadAllFiles: () => Promise<void>
}

export const PdfAttachment = forwardRef<PdfAttachmentRef, PdfAttachmentProps>(
  (
    {
      isSigned,
      onFilesChange,
      setCloudinaryUrls,
      existingFiles,
      maxFiles = 10,
      maxSizeMB = 10,
      expedienteId,
      expedienteCodigo,
      fecha = '',
      ubicacion = '',
    },
    ref
  ) => {
    const [files, setFiles] = useState<PdfFile[]>([])
    const [isDragging, setIsDragging] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const [isUploading, setIsUploading] = useState(false)
    const fileInputRef = useRef<HTMLInputElement>(null)

    // Convertir File a PdfFile
    const processFiles = useCallback(
      (fileList: FileList) => {
        const newFiles: PdfFile[] = []

        Array.from(fileList).forEach((file) => {
          if (file.type !== 'application/pdf') {
            setError('Solo se permiten archivos PDF')
            return
          }
          if (file.size > maxSizeMB * 1024 * 1024) {
            setError(`El archivo ${file.name} excede ${maxSizeMB}MB`)
            return
          }

          const url = URL.createObjectURL(file)
          newFiles.push({
            id: `${file.name}-${Date.now()}`,
            file,
            url,
            status: 'idle',
            progress: 0,
          })
        })

        return newFiles
      },
      [maxSizeMB]
    )

    const handleFileChange = useCallback(
      (e: ChangeEvent<HTMLInputElement>) => {
        setError(null)
        if (!e.target.files?.length) return
        const newFiles = processFiles(e.target.files)
        if (!newFiles) return
        if (files.length + newFiles.length > maxFiles) {
          setError(`Máximo ${maxFiles} archivos`)
          return
        }
        const updated = [...files, ...newFiles]
        setFiles(updated)
        if (fileInputRef.current) fileInputRef.current.value = ''
        onFilesChange?.(updated)
      },
      [files, maxFiles, processFiles, onFilesChange]
    )

    const handleRemoveFile = useCallback(
      (id: string) => {
        const fileToRemove = files.find((f) => f.id === id)
        if (fileToRemove) {
          URL.revokeObjectURL(fileToRemove.url)
          const updated = files.filter((f) => f.id !== id)
          setFiles(updated)
          onFilesChange?.(updated)
        }
      },
      [files, onFilesChange]
    )

    const handleDrop = useCallback(
      (e: DragEvent<HTMLDivElement>) => {
        e.preventDefault()
        setIsDragging(false)
        setError(null)
        if (!e.dataTransfer.files?.length) return
        const newFiles = processFiles(e.dataTransfer.files)
        if (!newFiles) return
        if (files.length + newFiles.length > maxFiles) {
          setError(`Máximo ${maxFiles} archivos`)
          return
        }
        const updated = [...files, ...newFiles]
        setFiles(updated)
        onFilesChange?.(updated)
      },
      [files, maxFiles, processFiles, onFilesChange]
    )

    const getCloudinaryUrls = useCallback((): CloudinaryDocument[] => {
      return files
  .filter((f) => f.status === 'success' && f.cloudinaryUrl)
  .map((f) => ({
    nombre: f.file?.name ?? 'Archivo sin nombre',
    url: f.cloudinaryUrl ?? '#',
    tipo: f.file?.type ?? 'application/pdf',
  }))

    }, [files])

    // Convertir File a base64
    const fileToBase64 = useCallback((file: File): Promise<string> => {
      return new Promise((resolve, reject) => {
        const reader = new FileReader()
        reader.readAsDataURL(file)
        reader.onload = () => resolve(reader.result as string)
        reader.onerror = (err) => reject(err)
      })
    }, [])

    const uploadAllFiles = useCallback(async () => {
      if (!files.length) {
        setError('No hay archivos para subir')
        return
      }
      setIsUploading(true)
      setError(null)

      try {
        const toUpload = files.filter((f) => f.status === 'idle')
        if (!toUpload.length) {
          setError('Todos los archivos ya están subidos')
          return
        }

        // Convertir archivos a base64
        const toUploadData = await Promise.all(
          toUpload.map(async (f) => ({
            id: 0,
            nombre: f.file.name,
            tomasDatosId: 0,
            tipo: f.file.type,
            archivo: await fileToBase64(f.file),
          }))
        )

        const uploaded = await UploadTomaDatos(toUploadData, {
	  expedienteCodigo: expedienteCodigo ?? expedienteId, // usa código si existe, si no el id
	  fecha,
	  localizacion: ubicacion, // UploadTomaDatos acepta 'localizacion'
	  ubicacion,               // opcional mantener compatibilidad si lo espera alguna parte
	})


        if (uploaded) {
  const safeUploaded = uploaded.filter(Boolean)

  setFiles((prev) =>
    prev.map((f) => {
      const match = safeUploaded.find((u) => u.nombre === f.file.name)
      return match
        ? { ...f, status: 'success', cloudinaryUrl: match.archivo }
        : f
    })
  )

  if (setCloudinaryUrls) {
    setCloudinaryUrls((prev) => [
      ...prev,
      ...safeUploaded.map((u) => ({
        nombre: u.nombre ?? 'Archivo sin nombre',
        url: u.archivo ?? '#',
        tipo: u.tipo ?? 'application/pdf',
      })),
    ])
  }
}

      } catch (err) {
        console.error('Error al subir:', err)
        setError('Error al subir los archivos')
      } finally {
        setIsUploading(false)
      }
    }, [files, expedienteId, fecha, ubicacion, setCloudinaryUrls, fileToBase64])

    useImperativeHandle(ref, () => ({ getCloudinaryUrls, uploadAllFiles }), [
      getCloudinaryUrls,
      uploadAllFiles,
    ])

    return (
      <div className='mt-6 border-t pt-6'>
        <h3 className='mb-4 font-medium'>Documentos Adjuntos</h3>
        <div className='grid gap-4'>
          {error && <p className='text-sm text-red-500'>{error}</p>}

          {isSigned ? (
            existingFiles?.length ? (
              <div className='space-y-2'>
                {existingFiles.filter(Boolean).map((f, i) => (
		  <div key={i} className='rounded-md border bg-gray-50 p-2'>
		    <FileText className='h-5 w-5 text-gray-500' />
		    <a href={f?.url ?? '#'} target='_blank' rel='noreferrer'>
		      {f?.nombre ?? 'Archivo sin nombre'}
		    </a>
		  </div>
		))}

              </div>
            ) : (
              <p className='text-sm text-gray-500'>No hay archivos adjuntos.</p>
            )
          ) : (
            <>
              <div
                className={`relative flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed p-6 transition-colors ${
                  isDragging ? 'border-primary bg-primary/5' : 'border-gray-300'
                }`}
                onDrop={handleDrop}
                onDragOver={(e) => e.preventDefault()}
              >
                <Upload className='mb-2 h-8 w-8 text-gray-400' />
                <p className='text-sm'>Haga clic o arrastre PDFs</p>
                <input
                  ref={fileInputRef}
                  type='file'
                  accept='application/pdf'
                  multiple
                  className='hidden'
                  onChange={handleFileChange}
                />
              </div>

              {files.map((f) => (
                <div key={f.id} className='rounded-md border bg-gray-50 p-2'>
                  <div className='flex items-center justify-between'>
                    <span>{f.file.name}</span>
                    {f.status === 'success' && (
                      <CheckCircle className='h-4 w-4 text-green-500' />
                    )}
                    {f.status === 'error' && (
                      <AlertCircle className='h-4 w-4 text-red-500' />
                    )}
                    <Button
                      size='sm'
                      variant='ghost'
                      onClick={() => handleRemoveFile(f.id)}
                    >
                      <X className='h-4 w-4' />
                    </Button>
                  </div>
                  {f.status === 'uploading' && <Progress value={f.progress} className='h-1' />}
                </div>
              ))}

              {files.length > 0 && (
                <Button onClick={uploadAllFiles} disabled={isUploading} size='sm'>
                  {isUploading ? 'Subiendo...' : 'Subir a Cloudinary'}
                </Button>
              )}
            </>
          )}
        </div>
      </div>
    )
  }
)

PdfAttachment.displayName = 'PdfAttachment'

