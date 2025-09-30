import { useCallback } from 'react'
import { deleteDocumentosById } from '@/data/tomaDatos'
import { AlertCircle, Upload, X } from 'lucide-react'
import { useDropzone } from 'react-dropzone'
import {
  AlertDialogHeader,
  AlertDialogFooter,
} from '@/components/ui/alert-dialog'
import {
  AlertDialog,
  AlertDialogTrigger,
  AlertDialogContent,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogCancel,
  AlertDialogAction,
} from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
import { TomaDatos } from '@/features/expedientes/components/formularios/schemas/tomaDatos/TomaDeDatos'

export function DocumentDrop({
  data,
  isEditing,
  updatedDocs,
  setUpdatedDocs,
  onChange,
}: {
  data: TomaDatos
  isEditing: boolean
  updatedDocs: TomaDatos['documentos']
  setUpdatedDocs: (updatedDocs: TomaDatos['documentos']) => void
  onChange: (data: TomaDatos) => void
}) {
  const onDrop = useCallback(
    (acceptedFiles: File[]) => {
      const newDocuments = acceptedFiles.map((file, index) => {
        const preview = URL.createObjectURL(file)

        return {
          id: Date.now() + index, // Temporal ID
          archivo: preview,
          tipo: file.type,
          nombre: file.name,
          tomasDatosId: data.id,
        }
      })

      console.log('Updated: ', updatedDocs)

      setUpdatedDocs([...updatedDocs, ...newDocuments])
    },
    [data, setUpdatedDocs, updatedDocs]
  )

  const removeFile = async (docId: number) => {
    await deleteDocumentosById(docId)
    const updateDocs = data.documentos.filter((doc) => doc.id !== docId)
    onChange({
      ...data,
      documentos: updateDocs,
    })
  }

  const removeUpdatedFile = (docId: number) => {
    const updateDocs = updatedDocs.filter((doc) => doc.id !== docId)
    setUpdatedDocs(updateDocs)
  }

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/*': [],
      'application/pdf': [],
    },
  })

  return (
    <div className='w-full'>
      {isEditing && (
        <div
          {...getRootProps()}
          className={`cursor-pointer rounded-lg border-2 border-dashed p-8 text-center transition-colors ${
            isDragActive
              ? 'border-primary bg-primary/10'
              : 'border-muted-foreground'
          }`}
        >
          <input {...getInputProps()} />
          <Upload className='w-12 h-12 mx-auto text-muted-foreground' />
          <p className='mt-2 text-sm text-muted-foreground'>
            {isDragActive
              ? 'Suelta las imágenes aquí'
              : 'Arrastra y suelta algunas imágenes aquí, o haz clic para seleccionar archivos'}
          </p>
        </div>
      )}
      {(data.documentos.length > 0 || updatedDocs.length > 0) && (
        <div className='mt-4'>
          <h4 className='mb-2 text-base font-medium'>Documentos cargados:</h4>
          <div className='grid grid-cols-3 gap-2 pb-10'>
            {data.documentos.filter((doc) => doc).length === 0 ? (
              <div className='col-span-3 text-center text-muted-foreground'>
                Sin documentos
              </div>
            ) : (
              data.documentos.map((doc) => (
                <div key={doc.id} className='relative group'>
                  {doc.tipo === 'application/pdf' ? (
                    doc.archivo.startsWith('blob:') ? (
                      <div className='flex flex-col items-center justify-center w-full bg-white rounded-md h-36'>
                        <img
                          src='/images/pdf-icon.svg'
                          alt='PDF'
                          className='w-10 h-10 mb-2'
                        />
                        <Button
                          size='sm'
                          onClick={() => window.open(doc.archivo, '_blank')}
                          className='text-white bg-primary'
                        >
                          Ver PDF
                        </Button>
                      </div>
                    ) : (
                      <iframe
                        src={doc.archivo}
                        className='w-full bg-white rounded-md h-36'
                        title={doc.nombre}
                      />
                    )
                  ) : (
                    <img
                      src={doc.archivo || '/images/jpg-icon.svg'}
                      alt={`Documento ${doc.id}`}
                      className='object-contain w-full bg-white rounded-md h-36'
                      width={96}
                      height={96}
                    />
                  )}
                  {isEditing && (
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button
                          variant='destructive'
                          size='icon'
                          className='absolute transition-opacity opacity-0 right-1 top-1 group-hover:opacity-100'
                        >
                          <X className='w-4 h-4' />
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent className='sm:max-w-md'>
                        <AlertDialogHeader>
                          <AlertDialogTitle className='flex items-center gap-2 text-destructive'>
                            <AlertCircle className='w-5 h-5' />
                            Confirmar eliminación
                          </AlertDialogTitle>
                          <AlertDialogDescription className='pt-2'>
                            ¿Estás seguro de que deseas eliminar esta imagen?
                            <span className='block mt-2 font-medium'>
                              Esta acción no se puede deshacer. Esto eliminará
                              permanentemente la imagen del servidor.
                            </span>
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter className='gap-2 sm:justify-start'>
                          <AlertDialogCancel className='mt-0'>
                            Cancelar
                          </AlertDialogCancel>
                          <AlertDialogAction
                            onClick={() => removeFile(doc.id)}
                            className='bg-destructive hover:bg-destructive/90'
                          >
                            Eliminar
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  )}
                  <div className='absolute bottom-0 left-0 right-0 p-1 text-xs text-white truncate bg-black/50'>
                    {doc.nombre}
                  </div>
                </div>
              ))
            )}
            {updatedDocs &&
              updatedDocs.length > 0 &&
              updatedDocs.map((doc) => (
                <div key={doc.id} className='relative group'>
                  {doc.tipo === 'application/pdf' ? (
                    doc.archivo.startsWith('blob:') ? (
                      <div className='flex flex-col items-center justify-center w-full bg-white rounded-md h-36'>
                        <img
                          src='/images/pdf-icon.svg'
                          alt='PDF'
                          className='w-10 h-10 mb-2'
                        />
                        <Button
                          size='sm'
                          onClick={() => window.open(doc.archivo, '_blank')}
                          className='text-white bg-primary'
                        >
                          Ver PDF
                        </Button>
                      </div>
                    ) : (
                      <iframe
                        src={doc.archivo}
                        className='w-full bg-white rounded-md h-36'
                        title={doc.nombre}
                      />
                    )
                  ) : (
                    <img
                      src={doc.archivo || '/images/jpg-icon.svg'}
                      alt={`Documento ${doc.id}`}
                      className='object-contain w-full bg-white rounded-md h-36'
                      width={96}
                      height={96}
                    />
                  )}
                  {isEditing && (
                    <Button
                      variant='destructive'
                      size='icon'
                      onClick={() => removeUpdatedFile(doc.id)}
                      className='absolute transition-opacity opacity-0 right-1 top-1 group-hover:opacity-100'
                    >
                      <X className='w-4 h-4' />
                    </Button>
                  )}
                  <div className='absolute bottom-0 left-0 right-0 p-1 text-xs text-white truncate bg-green-500'>
                    {doc.nombre}
                  </div>
                </div>
              ))}
          </div>
        </div>
      )}
    </div>
  )
}
