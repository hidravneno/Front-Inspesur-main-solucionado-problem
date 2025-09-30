import { useState } from 'react'
import { Image as ImagenDefecto, ChevronDown } from 'lucide-react'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Spinner } from '@/components/ui/spinner'
import { Defectos } from '@/features/expedientes/components/formularios/schemas/tomaDatos/Defectos'
import type { TomaDatos } from '@/features/expedientes/components/formularios/schemas/tomaDatos/TomaDeDatos'
import { ImageUploadModal } from '@/features/expedientes/components/formularios/utils/image-upload-modal'

export const RecursiveAccordion = ({
  data,
  comprobaciones,
  isEditing,
  onChange,
}: {
  data: TomaDatos
  comprobaciones: TomaDatos['comprobaciones'] | null
  isEditing: boolean
  onChange: (data: TomaDatos) => void
}) => {
  console.log('Comprobaciones: ', comprobaciones)
  const [imageModalOpen, setImageModalOpen] = useState(false)
  const [activeDetalleId, setActiveDetalleId] = useState<number | null>(null)

  if (!comprobaciones) {
    return <Spinner />
  }

  const getButtonColor = (
    comprobacionId: number,
    detalleId: number,
    buttonType: 'F' | 'D' | 'NA'
  ) => {
    const estado = data.comprobaciones
      .find((comprobacion) => comprobacion.id === comprobacionId)
      ?.comprobacionesDetalle.find(
        (detalle) => detalle.id === detalleId
      )?.estado

    if (!estado) {
      return 'bg-white'
    }

    if (estado === buttonType) {
      switch (buttonType) {
        case 'F':
          return 'bg-green-500 text-white'
        case 'D':
          return 'bg-red-500 text-white'
        case 'NA':
          return 'bg-gray-500 text-white'
      }
    }
  }

  const findComprobacionNombre = (
    comprobacionesArr: any[],
    id: number
  ): string | undefined => {
    for (const comprobacion of comprobacionesArr) {
      if (comprobacion.id === id) {
        return comprobacion.nombre
      }
      if (comprobacion.children && comprobacion.children.length > 0) {
        const found = findComprobacionNombre(comprobacion.children, id)
        if (found) return found
      }
    }
    return undefined
  }

  const updateComprobacionDetalle = (
    comprobacionId: number,
    detalleId: number,
    detalleNombre: string,
    newEstado: 'F' | 'D' | 'NA',
    codigoComprobacionDetalle: string,
    codigoComprobacion: string,
    selectedDefectoId?: number,
    selectedDefectoNombre?: string,
    archivo?: string
  ) => {
    const comprobacionExists = data.comprobaciones.some(
      (comprobacion) => comprobacion.id === comprobacionId
    )

    const existingDetalle = data.comprobaciones
      .find((comprobacion) => comprobacion.id === comprobacionId)
      ?.comprobacionesDetalle.find((detalle) => detalle.id === detalleId)

    let defectos =
      (existingDetalle?.defectosDetalle as Omit<
        Defectos,
        'id' | 'tomasDatosId' | 'comprobacionesDetalleId' | 'comentario'
      >[]) || []

    if (newEstado === 'D' && selectedDefectoId && selectedDefectoNombre) {
      const defectoIndex = defectos.findIndex(
        (d) => d.defectosDetalleId === selectedDefectoId
      )

      if (defectoIndex === -1) {
        defectos = [
          ...defectos,
          {
            defectosDetalleId: selectedDefectoId,
            defecto: selectedDefectoNombre,
          },
        ]
      } else {
        defectos = [
          ...defectos.slice(0, defectoIndex),
          ...defectos.slice(defectoIndex + 1),
        ]
      }
    }

    if (newEstado !== 'D') {
      defectos = []
    }

    const updatedData = {
      ...data,
      comprobaciones: comprobacionExists
        ? data.comprobaciones.map((comprobacion) => {
            if (comprobacion.id === comprobacionId) {
              const detalleExists = comprobacion.comprobacionesDetalle.some(
                (detalle) => detalle.id === detalleId
              )
              return {
                ...comprobacion,
                codigo: codigoComprobacion,
                comprobacionesDetalle: detalleExists
                  ? comprobacion.comprobacionesDetalle.map((detalle) => {
                      if (detalle.id === detalleId) {
                        return {
                          ...detalle,
                          estado: newEstado,
                          defectosDetalle: defectos,
                          archivo: archivo || detalle.archivo,
                          codigo: codigoComprobacionDetalle,
                          comprobacionesDetalleValuesId:
                            detalle.comprobacionesDetalleValuesId || null,
                        }
                      }
                      return detalle
                    })
                  : [
                      ...comprobacion.comprobacionesDetalle,
                      {
                        id: detalleId,
                        estado: newEstado,
                        nombre: detalleNombre,
                        archivo: archivo || null,
                        codigo: codigoComprobacionDetalle,
                        defectosDetalle: defectos,
                        comprobacionesDetalleValuesId: null,
                      },
                    ],
              }
            } else {
              return {
                ...comprobacion,
              }
            }
          })
        : [
            ...data.comprobaciones,
            {
              id: comprobacionId,
              nombre:
                findComprobacionNombre(comprobaciones, comprobacionId) ||
                `${comprobacionId}. Error en nombre`,
              codigo: codigoComprobacion,
              children: [],
              comprobacionesDetalle: [
                {
                  id: detalleId,
                  estado: newEstado,
                  nombre: detalleNombre,
                  archivo: archivo || null,
                  codigo: codigoComprobacionDetalle,
                  defectosDetalle: defectos,
                  comprobacionesDetalleValuesId: null,
                },
              ],
            },
          ],
    }
    onChange(updatedData as TomaDatos)
  }

  const renderAccordionItems = (
    comprobaciones: TomaDatos['comprobaciones'],
    isEditing: boolean
  ) => {
    return comprobaciones.map((comprobacion) => (
      <AccordionItem
        value={`comprobacion-${comprobacion.id}`}
        key={comprobacion.id}
      >
        <div className='flex items-center'>
          <div className='w-8 text-sm font-medium'>{comprobacion.codigo}.</div>
          <div className='flex-1'>
            <AccordionTrigger className='hover:no-underline'>
              <span className='text-sm font-medium'>{comprobacion.nombre}</span>
            </AccordionTrigger>
          </div>
        </div>
        <AccordionContent className='pl-8'>
          {comprobacion.comprobacionesDetalle &&
            comprobacion.comprobacionesDetalle.map((detalle) => {
              const dataDetalle = data.comprobaciones
                .find((c) => c.id === comprobacion.id)
                ?.comprobacionesDetalle.find((d) => d.id === detalle.id)

              const comprobacionDetalle = comprobaciones
                .find((c) => c.id === comprobacion.id)
                ?.comprobacionesDetalle.find((d) => d.id === detalle.id)

              const defectos = comprobacionDetalle?.defectosDetalle || []

              return (
                <div
                  key={detalle.id}
                  className='mb-2 flex flex-col items-start sm:flex-row sm:items-center'
                >
                  <div className='flex-1'>
                    <span className='flex items-start text-start text-sm font-medium'>
                      {detalle.codigo}. {detalle.nombre}
                    </span>
                    {dataDetalle?.defectosDetalle &&
                      dataDetalle.defectosDetalle.length > 0 &&
                      dataDetalle.estado === 'D' && (
                        <div className='mt-1 text-xs text-red-500'>
                          <ul className='list-disc pl-10 text-start'>
                            {dataDetalle.defectosDetalle.map((defecto) => (
                              <li key={defecto.id}>{defecto.defecto}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                  </div>
                  <div className='mt-2 flex flex-wrap sm:mt-0'>
                    <Button
                      variant='outline'
                      size='sm'
                      className={`mx-1 w-12 ${getButtonColor(
                        comprobacion.id,
                        detalle.id,
                        'F'
                      )}`}
                      onClick={(e) => {
                        e.preventDefault()
                        updateComprobacionDetalle(
                          comprobacion.id,
                          detalle.id,
                          detalle.nombre,
                          'F',
                          detalle.codigo,
                          comprobacion.codigo
                        )
                      }}
                      disabled={!isEditing}
                    >
                      F
                    </Button>

                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button
                          variant='outline'
                          size='sm'
                          className={`mx-1 w-12 ${getButtonColor(
                            comprobacion.id,
                            detalle.id,
                            'D'
                          )}`}
                          disabled={!isEditing}
                        >
                          D <ChevronDown className='ml-1 h-3 w-3' />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align='end'>
                        {defectos.map((defecto) => {
                          const isSelected = dataDetalle?.defectosDetalle?.some(
                            (d) => d.defectosDetalleId === defecto.id
                          )

                          return (
                            <DropdownMenuItem
                              key={defecto.id}
                              className={isSelected ? 'bg-red-100' : ''}
                              onClick={(e) => {
                                console.log(defecto)
                                e.preventDefault()
                                e.stopPropagation()
                                updateComprobacionDetalle(
                                  comprobacion.id,
                                  detalle.id,
                                  detalle.nombre,
                                  'D',
                                  detalle.codigo,
                                  comprobacion.codigo,
                                  defecto.id,
                                  defecto.defecto
                                )
                              }}
                            >
                              {defecto.defecto}
                              {isSelected ? (
                                <span className='ml-2'>✓</span>
                              ) : (
                                <span className='ml-2 opacity-0'>✓</span>
                              )}
                            </DropdownMenuItem>
                          )
                        })}
                      </DropdownMenuContent>
                    </DropdownMenu>

                    <Button
                      variant='outline'
                      size='sm'
                      className={`mx-1 w-12 ${getButtonColor(
                        comprobacion.id,
                        detalle.id,
                        'NA'
                      )}`}
                      onClick={(e) => {
                        e.preventDefault()
                        updateComprobacionDetalle(
                          comprobacion.id,
                          detalle.id,
                          detalle.nombre,
                          'NA',
                          detalle.codigo,
                          comprobacion.codigo
                        )
                      }}
                      disabled={!isEditing}
                    >
                      NA
                    </Button>
                    <Button
                      variant='outline'
                      size='sm'
                      className='mx-1 w-10'
                      onClick={(e) => {
                        e.preventDefault()
                        setActiveDetalleId(detalle.id)
                        setImageModalOpen(true)
                      }}
                      disabled={!isEditing}
                    >
                      <ImagenDefecto className='h-4 w-4' />
                    </Button>
                  </div>
                  {activeDetalleId === detalle.id && (
                    <ImageUploadModal
                      isOpen={imageModalOpen}
                      onClose={() => setImageModalOpen(false)}
                      onSave={(newFile) => {
                        updateComprobacionDetalle(
                          comprobacion.id,
                          detalle.id,
                          detalle.nombre,
                          dataDetalle?.estado as 'F' | 'D' | 'NA',
                          detalle.codigo,
                          comprobacion.codigo,
                          undefined,
                          undefined,
                          newFile
                        )
                        setImageModalOpen(false)
                      }}
                      currentImage={dataDetalle?.archivo || null}
                    />
                  )}
                </div>
              )
            })}
          {comprobacion.children && comprobacion.children.length > 0 && (
            <Accordion type='multiple' className='w-full'>
              {renderAccordionItems(comprobacion.children, isEditing)}
            </Accordion>
          )}
        </AccordionContent>
      </AccordionItem>
    ))
  }

  return (
    <Accordion type='multiple' className='w-full'>
      {renderAccordionItems(comprobaciones, isEditing)}
    </Accordion>
  )
}
