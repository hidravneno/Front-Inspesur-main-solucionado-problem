import { useState, useCallback } from 'react'
import { X, ImageIcon, Loader2 } from 'lucide-react'
import { useDropzone } from 'react-dropzone'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { UploadTomaDatos } from '@/features/expedientes/components/formularios/utils/UploadTomaDatos'

interface ImageUploadModalProps {
  isOpen: boolean
  onClose: () => void
  onSave: (file: string) => void
  currentImage?: string | null
  expedienteId?: string         // opcional: fallback
  expedienteCodigo?: string     // opcional: preferido
}

export function ImageUploadModal({
  isOpen,
  onClose,
  onSave,
  currentImage,
  expedienteId,
  expedienteCodigo,
}: ImageUploadModalProps) {
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(currentImage || null)
  const [isLoading, setIsLoading] = useState(false)

  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      const selectedFile = acceptedFiles[0]
      setFile(selectedFile)

      const objectUrl = URL.createObjectURL(selectedFile)
      setPreview(objectUrl)
    }
  }, [])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/*': ['.jpeg', '.jpg', '.png', '.webp'],
    },
    maxFiles: 1,
  })

  const handleSave = async () => {
    if (file) {
      setIsLoading(true)

      // calcular la clave preferida: codigo si existe y no es 'NA', si no usar id
      const expedienteKey =
        expedienteCodigo && expedienteCodigo !== 'NA'
          ? expedienteCodigo
          : expedienteId

      const uploadedFiles = await UploadTomaDatos(
        [
          {
            id: 0,
            archivo: URL.createObjectURL(file),
            tipo: file.type,
            nombre: file.name,
            tomasDatosId: 0,
          },
        ],
        {
          // **IMPORTANTE**: pasar expedienteCodigo (no expedienteId)
          expedienteCodigo: expedienteKey,
          fecha: new Date().toISOString(),
          localizacion: 'Oficina', // usar "localizacion" explícito
        }
      )

      setIsLoading(false)
      if (uploadedFiles && uploadedFiles.length > 0) {
        onSave(uploadedFiles[0].archivo)
      }
      onClose()
    }
  }
  const handleRemove = () => {
    setFile(null)
    if (preview) {
      URL.revokeObjectURL(preview)
      setPreview(null)
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className='sm:max-w-md'>
        <DialogHeader>
          <DialogTitle>Subir Imagen</DialogTitle>
          <DialogDescription>
            Arrastra una imagen o haz click para buscarla.
          </DialogDescription>
        </DialogHeader>
        <div className='grid gap-4 py-4'>
          {preview ? (
            <div className='relative'>
              <img
                src={preview || '/placeholder.svg'}
                alt={`Preview-${file?.name}`}
                className='h-auto max-h-[300px] w-full rounded-md border object-contain'
                width={96}
                height={96}
              />
              <Button
                variant='destructive'
                size='icon'
                className='absolute w-8 h-8 rounded-full right-2 top-2'
                onClick={handleRemove}
              >
                <X className='w-4 h-4' />
              </Button>
            </div>
          ) : (
            <div
              {...getRootProps()}
              className={`cursor-pointer rounded-md border-2 border-dashed p-8 text-center transition-colors ${
                isDragActive
                  ? 'border-primary bg-primary/10'
                  : 'border-muted-foreground/20'
              }`}
            >
              {/* TODO: Comprobar que funciona el capture="enviroment" en movil */}
              <input {...getInputProps()} capture='environment' />
              <div className='flex flex-col items-center gap-2'>
                <ImageIcon className='w-10 h-10 text-muted-foreground' />
                <p className='text-sm text-muted-foreground'>
                  {isDragActive
                    ? 'Arrastra una imagen aquí.'
                    : 'Arrastra una imagen o haz click para buscarla.'}
                </p>
              </div>
            </div>
          )}
        </div>
        <DialogFooter>
          <Button variant='outline' onClick={onClose}>
            Cancelar
          </Button>
          <Button onClick={handleSave} disabled={!file || isLoading}>
            {isLoading ? (
              <Loader2 className='w-4 h-4 mr-2 animate-spin' />
            ) : null}
            Subir
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
