import { generatePDF } from '@/features/expedientes/utils/generatePDF'
import { formatFullDateTime, calcularDuracion } from '@/utils/dateUtils'

import { useEffect, useState } from 'react'
import { CheckCircle } from 'lucide-react'
import {
  ResultadoMedidaRealizada,
  resultadoMedidasRealizadasAscensoresLentos,
  resultadoMedidasRealizadasAscensoresRapidos,
} from '@/features/expedientes/components/formularios/data/resultado-medidas-realizadas'
import type { Expediente } from '@/features/expedientes/components/formularios/schemas/expedientes/Expediente'
import {
  formatDate,
  formatTimestamp,
} from '@/features/expedientes/utils/generatePDF'
import { medidasSeguridad } from '../../components/formularios/data/medidas-seguridad'

export const PdfContent = ({
  data,
  signed,
}: {
  data: Expediente
  signed: boolean
}) => {
  const [resultadoMedidasRealizadas, setResultadoMedidasRealizadas] = useState<
    ResultadoMedidaRealizada[]
  >([])



const mapDesfavorableDetalle = (detalle: string) => {
  switch (detalle) {
    case 'con_defectos_graves':
      return 'Con defectos graves'
    case 'con_defectos_muy_graves':
      return 'Con defectos muy graves'
    case 'con_defectos_graves_no_corregidos':
      return 'Con defectos graves no corregidos'
    default:
      return detalle.replace(/_/g, ' ')
  }
}






//Comentario Reset 2






  useEffect(() => {
    setResultadoMedidasRealizadas(
      data.tipoAscensor === 'lenta'
        ? resultadoMedidasRealizadasAscensoresLentos
        : resultadoMedidasRealizadasAscensoresRapidos
    )
  }, [data.tipoAscensor])

  return (
    <div className='flex flex-col space-y-6'>
      {/* Header */}
      <div className='border-b pb-4 text-center'>
        <h1 className='text-xl font-bold'>HOJA DE TOMA DE DATOS</h1>
        <p className='mt-1 text-sm text-gray-600'>Expediente: {data.codigo}</p>
      </div>

      {/* Main content */}
      <div className='grid grid-cols-1 gap-6'>
        {/* Client Information */}
        <div className='rounded-md border p-4'>
          <h2 className='mb-2 border-b pb-1 text-lg font-bold'>
            Datos del Cliente
          </h2>
          <div className='grid grid-cols-2 gap-2 text-sm'>
            <div>
              <p className='font-semibold'>Nombre:</p>
              <p>{data.cliente?.nombre || 'No especificado'}</p>
            </div>
            <div>
              <p className='font-semibold'>NIF:</p>
              <p>{data.cliente?.nifCliente || 'No especificado'}</p>
            </div>
            <div>
              <p className='font-semibold'>Dirección:</p>
              <p>{data.cliente?.direccion || 'No especificada'}</p>
            </div>
            <div>
              <p className='font-semibold'>Población:</p>
              <p>{data.cliente?.poblacion || 'No especificada'}</p>
            </div>
            <div>
              <p className='font-semibold'>Teléfono:</p>
              <p>{data.cliente?.telefono1 || 'No especificado'}</p>
            </div>
            <div>
              <p className='font-semibold'>Email:</p>
              <p className='truncate'>
                {data.cliente?.contacto || 'No especificado'}
              </p>
            </div>
          </div>
        </div>

        {/* Installation Information */}
        <div className='rounded-md border p-4'>
          <h2 className='mb-2 border-b pb-1 text-lg font-bold'>
            Datos de la Instalación
          </h2>
          <div className='grid grid-cols-2 gap-2 text-sm'>
            <div>
              <p className='font-semibold'>RAE:</p>
              <p>{data.instalacion?.raeInstalacion || 'No especificado'}</p>
            </div>
            <div>
              <p className='font-semibold'>Fecha Inspección:</p>
              <p>{data.instalacion?.fechaInspeccion || 'No especificada'}</p>
            </div>
            <div>
              <p className='font-semibold'>Tipo Inspección:</p>
              <p className='capitalize'>
                {data.instalacion?.tipoInspeccion || 'No especificado'}
              </p>
            </div>
            <div>
              <p className='font-semibold'>Tipo Ascensor:</p>
              <p className='capitalize'>
                {data.tipoAscensor === 'lenta'
                  ? 'Velocidad lenta'
                  : 'Velocidad normal'}
              </p>
            </div>
            <div>
              <p className='font-semibold'>Resultado:</p>
<p
  className={`font-medium ${
    data.instalacion.resultadoInspeccion.resultadoInspeccion === 'favorable'
      ? 'text-green-600'
      : 'text-red-600'
  }`}
>
  {(() => {
    const resultadoRaw =
      data.instalacion.resultadoInspeccion.resultadoInspeccion || 'No especificado'

    if (resultadoRaw === 'favorable') {
      const leves = data.instalacion?.inspeccionAnterior?.existenciaDefectosLeves?.toLowerCase()
      if (leves === 'sí' || leves === 'si') {
        return 'Favorable (Con defectos leves)'
      } else if (leves === 'no') {
        return 'Favorable (Sin defectos leves)'
      } else {
        return 'Favorable'
      }
    } else {
      const detalle = data.instalacion.resultadoInspeccion.desfavorableDetalle
      return `Desfavorable${
        detalle ? ` (${mapDesfavorableDetalle(detalle)})` : ''
      }`
    }
  })()}
</p>


            </div>
          </div>
        </div>

        {/* Información adicional del expediente */}
        <div className='rounded-md border p-4'>
          <h2 className='mb-2 border-b pb-1 text-lg font-bold'>
            Información Adicional del Expediente
          </h2>
          <div className='grid grid-cols-2 gap-2 text-sm'>
            <div>
              <p className='font-semibold'>Fecha Renovación:</p>
              <p>
                {formatTimestamp(
                  data.datosExpediente?.estadoFechasExpediente
                    ?.fechaProximaInspeccion ?? 0
                )}
              </p>
            </div>
            <div>
              <p className='font-semibold'>Fecha Inspección:</p>
              <p>
                {formatTimestamp(
                  data.datosExpediente?.estadoFechasExpediente?.fechaInspeccion
                )}
              </p>
            </div>
            <div>
              <p className='font-semibold'>Fecha Límite Corrección:</p>
              <p>
                {formatTimestamp(
                  data.datosExpediente?.estadoFechasExpediente
                    ?.fechaLimiteCorreccion ?? 0
                )}
              </p>
            </div>
            <div>
              <p className='font-semibold'>Fecha Próxima Inspección:</p>
              <p>
                {formatTimestamp(
                  data.datosExpediente?.estadoFechasExpediente
                    ?.fechaProximaInspeccion ?? 0
                )}
              </p>
            </div>
            <div>
              <p className='font-semibold'>Observaciones:</p>
              <p>{data.datosExpediente?.observaciones || 'No especificadas'}</p>
            </div>
          </div>
        </div>

        

        {/* Datos del Ascensor */}
{data.instalacion?.ascensor && (
  <div className='rounded-md border p-4'>
    <h2 className='mb-2 border-b pb-1 text-lg font-bold'>
      Datos del Ascensor
    </h2>
    <div className='grid grid-cols-2 gap-2 text-sm'>
      <div>
        <p className='font-semibold'>Titular:</p>
        <p>{data.instalacion.ascensor.titular || 'No especificado'}</p>
      </div>
      <div>
        <p className='font-semibold'>Emplazamiento:</p>
        <p>{data.instalacion.ascensor.emplazamiento || 'No especificado'}</p>
      </div>
      <div>
        <p className='font-semibold'>Tipo Edificio:</p>
        <p>{data.instalacion.ascensor.tipoEdificio || 'No especificado'}</p>
      </div>
      <div>
        <p className='font-semibold'>Marca/Fabricante:</p>
        <p>{data.instalacion.ascensor.marcaFabricante || 'No especificado'}</p>
      </div>
      <div>
        <p className='font-semibold'>Empresa Conservadora:</p>
        <p>{data.instalacion.ascensor.empresaConservadora || 'No especificada'}</p>
      </div>
      <div>
        <p className='font-semibold'>Fecha Puesta en Servicio:</p>
        <p>{data.instalacion.ascensor.fechaPuestaServicio || 'No especificada'}</p>
      </div>
      <div>
        <p className='font-semibold'>Población:</p>
        <p>{data.instalacion.ascensor.poblacion || 'No especificada'}</p>
      </div>
      <div>
        <p className='font-semibold'>Empresa instaladora:</p>
        <p>{data.instalacion.ascensor.empresaInstaladora || 'No especificada'}</p>
      </div>
      <div>
        <p className='font-semibold'>CIF Conservadora:</p>
        <p>{data.instalacion.ascensor.cifConservadora || 'No especificado'}</p>
      </div>
      <div className='col-span-2'>
        <p className='font-semibold'>Legislación / Normativa de aplicación:</p>
        <p>
          {data.instalacion.ascensor.legislacion || ''}
          {data.instalacion.ascensor.normativaAplicacion
            ? ` / ${data.instalacion.ascensor.normativaAplicacion}`
            : ''}
          {data.instalacion.ascensor.normaArmonizada
            ? ` (${data.instalacion.ascensor.normaArmonizada})`
            : ''}
        </p>
      </div>
    </div>
  </div>
)}



        {/* Technical Characteristics */}
        {data.instalacion?.caracteristicasTecnicas && (
  <div className='rounded-md border p-4'>
    <h2 className='mb-2 border-b pb-1 text-lg font-bold'>
      Características Técnicas
    </h2>
    <div className='grid grid-cols-2 gap-2 text-sm'>
      <div>
        <p className='font-semibold'>Accionamiento:</p>
        <p className='capitalize'>
          {data.instalacion.caracteristicasTecnicas.accionamiento || 'No especificado'}
        </p>
      </div>
      <div>
        <p className='font-semibold'>Cuarto de Máquinas:</p>
        <p className='capitalize'>
          {data.instalacion.caracteristicasTecnicas.cuartoMaquinas || 'No especificado'}
        </p>
      </div>
      <div>
        <p className='font-semibold'>Cuarto de Poleas:</p>
        <p>{data.instalacion.caracteristicasTecnicas.cuartoPoleas || 'No especificado'}</p>
      </div>
      <div>
        <p className='font-semibold'>Recinto:</p>
        <p>{data.instalacion.caracteristicasTecnicas.recinto || 'No especificado'}</p>
      </div>
      <div>
        <p className='font-semibold'>Capacidad (personas):</p>
        <p>{data.instalacion.caracteristicasTecnicas.numPersonas || 'No especificado'}</p>
      </div>
      <div>
        <p className='font-semibold'>Carga Nominal (kg):</p>
        <p>{data.instalacion.caracteristicasTecnicas.cargaNominal || 'No especificado'}</p>
      </div>
      <div>
        <p className='font-semibold'>Número de Paradas:</p>
        <p>{data.instalacion.caracteristicasTecnicas.numParadas || 'No especificado'}</p>
      </div>
      <div>
        <p className='font-semibold'>Recorrido (m):</p>
        <p>{data.instalacion.caracteristicasTecnicas.recorrido || 'No especificado'}</p>
      </div>
      <div>
        <p className='font-semibold'>Velocidad Nominal (m/s):</p>
        <p>{data.instalacion.caracteristicasTecnicas.velocidadNominal || 'No especificado'}</p>
      </div>
      <div>
        <p className='font-semibold'>Tipo Puertas Cabina:</p>
        <p>{data.instalacion.caracteristicasTecnicas.tipoPuertasCabina || 'No especificado'}</p>
      </div>
      <div>
        <p className='font-semibold'>Tipo Puertas Piso:</p>
        <p>{data.instalacion.caracteristicasTecnicas.tipoPuertasPiso || 'No especificado'}</p>
      </div>
      <div className='col-span-2'>
        <p className='font-semibold'>Cables / Cintas / Otros:</p>
        <p>{data.instalacion.caracteristicasTecnicas.cables || 'No especificado'}</p>
      </div>
    </div>
  </div>
)}


        {/* Sesiones de trabajo manuales */}
<div className='rounded-md border p-4'>
  <h2 className='mb-2 border-b pb-1 text-lg font-bold'>
    Sesiones de Trabajo Manuales
  </h2>
  <div className='grid grid-cols-2 gap-2 text-sm'>
    <div>
      <p className='font-semibold'>Fecha Inicio:</p>
      <p>
        {formatFullDateTime(
          data.datosExpediente?.sesionesTrabajoManuales?.fechaInicio
        )}
      </p>
    </div>
    <div>
      <p className='font-semibold'>Fecha Final:</p>
      <p>
        {formatFullDateTime(
          data.datosExpediente?.sesionesTrabajoManuales?.fechaFinal
        )}
      </p>
    </div>
    <div>
      <p className='font-semibold'>Dirección Inicio:</p>
      <p>
        {data.datosExpediente?.sesionesTrabajoManuales?.direccionInicio ||
          'No especificada'}
      </p>
    </div>
    <div>
      <p className='font-semibold'>Dirección Final:</p>
      <p>
        {data.datosExpediente?.sesionesTrabajoManuales?.direccionFinal ||
          'No especificada'}
      </p>
    </div>
    <div>
      <p className='font-semibold'>Duración:</p>
      <p>
        {calcularDuracion(
          data.datosExpediente?.sesionesTrabajoManuales?.fechaInicio,
          data.datosExpediente?.sesionesTrabajoManuales?.fechaFinal
        )}
      </p>
    </div>
  </div>
</div>

{/* Notas */}
<div className='rounded-md border p-4'>
  <h2 className='mb-2 border-b pb-1 text-lg font-bold'>Notas</h2>
  <p className='whitespace-pre-wrap text-sm'>
    {data.tomaDatos?.notas?.texto?.trim()
  ? data.tomaDatos.notas.texto
  : 'No hay notas en este expediente.'}

  </p>
</div>


	{/* Inspección Anterior */}
{data.instalacion?.inspeccionAnterior && (
  <div className='rounded-md border p-4'>
    <h2 className='mb-2 border-b pb-1 text-lg font-bold'>
      Inspección Anterior
    </h2>
    <div className='grid grid-cols-2 gap-2 text-sm'>
      <div>
        <p className='font-semibold'>Nº Certificado:</p>
        <p>
          {data.instalacion.inspeccionAnterior.numCertificado || 'No especificado'}
        </p>
      </div>
      <div>
        <p className='font-semibold'>Aportado:</p>
        <p>
          {data.instalacion.inspeccionAnterior.aportado || 'No especificado'}
        </p>
      </div>
      <div>
        <p className='font-semibold'>Fecha Inspección Anterior:</p>
        <p>
          {data.instalacion.inspeccionAnterior.fechaInspeccionAnterior || 'No especificada'}
        </p>
      </div>
      <div>
        <p className='font-semibold'>¿Existían defectos leves?</p>
        <p>
          {data.instalacion.inspeccionAnterior.existenciaDefectosLeves || 'No especificado'}
        </p>
      </div>
      {data.instalacion.inspeccionAnterior.especificarDefectosLeves && (
        <div className='col-span-2'>
          <p className='font-semibold'>Especificación defectos leves:</p>
          <p>{data.instalacion.inspeccionAnterior.especificarDefectosLeves}</p>
        </div>
      )}
    </div>
  </div>
)}










        {/* Resultados de medidas realizadas */}
        <div className='rounded-md border p-4'>
          <h2 className='mb-2 border-b pb-1 text-lg font-bold'>
            Resultados de Medidas Realizadas
          </h2>
          <div className='grid grid-cols-2 gap-2 text-sm'>
            {resultadoMedidasRealizadas.map((medida, index) => (
              <div key={index}>
                <p className='font-semibold'>{medida.label}:</p>
                <p>
                  {data.instalacion?.resultadosMedidasRealizadas?.[
                    medida.value.split(
                      '.'
                    )[1] as keyof typeof data.instalacion.resultadosMedidasRealizadas
                  ] || 'No especificada'}{' '}
                  {medida.unit}
                </p>
              </div>
            ))}
          </div>
        </div>

	
	
	







        {/* Identificación de equipos de medida utilizados */}
        <div className='rounded-md border p-4'>
          <h2 className='mb-2 border-b pb-1 text-lg font-bold'>
            Identificación de Equipos de Medida Utilizados
          </h2>
          <div className='grid grid-cols-2 gap-2 text-sm'>
            <div>
              <p className='font-semibold'>Multímetro:</p>
              <p>
                {data.instalacion?.identificacionEquiposMedidaUtilizados
                  ?.multimetro || 'No especificado'}
              </p>
            </div>
            <div>
              <p className='font-semibold'>Comprador Diferenciales:</p>
              <p>
                {data.instalacion?.identificacionEquiposMedidaUtilizados
                  ?.comprDiferenciales || 'No especificado'}
              </p>
            </div>
            <div>
              <p className='font-semibold'>
                Comprobador Instalaciones Eléctricas:
              </p>
              <p>
                {data.instalacion?.identificacionEquiposMedidaUtilizados
                  ?.comprobadorInstElectricas || 'No especificado'}
              </p>
            </div>
            <div>
              <p className='font-semibold'>Flexómetro:</p>
              <p>
                {data.instalacion?.identificacionEquiposMedidaUtilizados
                  ?.flexometro || 'No especificado'}
              </p>
            </div>
            <div>
              <p className='font-semibold'>Calibre:</p>
              <p>
                {data.instalacion?.identificacionEquiposMedidaUtilizados
                  ?.calibre || 'No especificado'}
              </p>
            </div>
            <div>
              <p className='font-semibold'>Dinamómetro:</p>
              <p>
                {data.instalacion?.identificacionEquiposMedidaUtilizados
                  ?.dinamometro || 'No especificado'}
              </p>
            </div>
            <div>
              <p className='font-semibold'>Tacómetro:</p>
              <p>
                {data.instalacion?.identificacionEquiposMedidaUtilizados
                  ?.tacometro || 'No especificado'}
              </p>
            </div>
            <div>
              <p className='font-semibold'>Luxómetro:</p>
              <p>
                {data.instalacion?.identificacionEquiposMedidaUtilizados
                  ?.luxometro || 'No especificado'}
              </p>
            </div>
          </div>
        </div>
        {/* medidas mínimas */}
        {data.tipoAscensor !== 'normal' && data.instalacion?.medidasMinimas ? (
          <div className='rounded-md border p-4'>
            <h2 className='mb-2 border-b pb-1 text-lg font-bold'>
              Medidas Mínimas
            </h2>

            <div className='grid grid-cols-2 gap-2 text-sm'>
              <div>
                <p className='font-semibold'>Fecha:</p>
                <p>
                  {data.instalacion.medidasMinimas?.fecha || 'No especificada'}
                </p>
              </div>
              <div>
                <p className='font-semibold'>Adjuntar Anexo:</p>
                <p>
                  {data.instalacion.medidasMinimas?.adjuntarAnexo ? 'Sí' : 'No'}
                </p>
              </div>
            </div>
            <div>
              <p className='mt-2 font-semibold'>Medidas:</p>
              <ul className='mt-1 list-disc space-y-1 pl-5'>
                {data.instalacion.medidasMinimas?.medidas.map((medida, i) => (
                  <li key={i} className='text-gray-700'>
                    {medidasSeguridad.find((m) => m.id === medida)?.label ||
                      'No especificada'}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        ) : null}

        {/* Comprobaciones */}
        {data.tomaDatos?.comprobaciones &&
          data.tomaDatos.comprobaciones.length > 0 && (
            <div className='print-section rounded-md border p-4'>
              <h2 className='mb-2 border-b pb-1 text-lg font-bold'>
                Comprobaciones realizadas
              </h2>
              <div className='space-y-4 text-sm'>
                {data.tomaDatos.comprobaciones.map((comp, i) => (
                  <div key={i} className='mb-3'>
                    <p className='border-b border-gray-200 pb-1 font-semibold'>
                      {comp.codigo}. {comp.nombre}
                    </p>
                    <table className='mt-2 w-full text-xs'>
                      <thead>
                        <tr className='bg-gray-50'>
                          <th className='w-3/4 px-2 py-1 text-left'>
                            Comprobación
                          </th>
                          <th className='w-1/4 px-2 py-1 text-center'>
                            Estado
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {comp.comprobacionesDetalle.map((det, j) => (
                          <tr key={j} className='border-t border-gray-100'>
                            <td className='px-2 py-1'>
                              {det.codigo}. {det.nombre}
                            </td>
                            <td className='px-2 py-1 text-center'>
                              <span
                                className={`inline-flex h-6 w-6 items-center justify-center rounded-full ${
                                  det.estado === 'F'
                                    ? 'bg-green-100 text-green-700'
                                    : det.estado === 'D'
                                      ? 'bg-red-100 text-red-700'
                                      : 'bg-gray-100 text-gray-700'
                                }`}
                              >
                                {det.estado}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ))}
              </div>
            </div>
          )}

        {/* Defects Summary */}
        {data.tomaDatos?.comprobaciones &&
          data.tomaDatos.comprobaciones.some((comp) =>
            comp.comprobacionesDetalle.some((det) => det.estado === 'D')
          ) && (
            <div className='print-section rounded-md border border-red-200 bg-red-50 p-4'>
              <h2 className='mb-2 border-b border-red-200 pb-1 text-lg font-bold text-red-700'>
                Defectos Detectados
              </h2>
              <div className='space-y-2 text-sm'>
                {data.tomaDatos.comprobaciones.map(
                  (comp, i) =>
                    comp.comprobacionesDetalle.some(
                      (det) => det.estado === 'D'
                    ) && (
                      <div key={i} className='mb-3'>
                        <p className='font-semibold text-red-800'>
                          {comp.codigo}. {comp.nombre}:
                        </p>
                        <ul className='mt-1 list-disc space-y-1 pl-5'>
                          {comp.comprobacionesDetalle
                            .filter((det) => det.estado === 'D')
                            .map((det, j) => (
                              <li key={j} className='list-none text-red-700'>
                                <span className='font-medium'>
                                  {det.codigo}. {det.nombre}
                                </span>
                                {det.defectosDetalle &&
                                  det.defectosDetalle.length > 0 && (
                                    <ul className='mt-1 list-disc pl-5 text-xs text-red-700'>
                                      {det.defectosDetalle.map((defecto, k) => (
                                        <li key={k} className='mt-1'>
                                          <span className='font-medium'>
                                            {defecto.defecto}
                                          </span>
                                          {defecto.comentario && (
                                            <p className='mt-0.5 pl-2 text-xs text-red-600'>
                                              Comentario:
                                              <span className='italic'>
                                                {' '}
                                                {defecto.comentario}
                                              </span>
                                            </p>
                                          )}
                                        </li>
                                      ))}
                                    </ul>
                                  )}
                              </li>
                            ))}
                        </ul>
                      </div>
                    )
                )}
              </div>
            </div>
          )}

                        {/* Footer */}
        <div className='mt-4 border-t p-8 text-center'>
          {/*
<p className='text-sm text-gray-600'>
  Este documento es un certificado oficial de inspección.
</p>
*/}

          <p className='text-sm text-gray-600'>
            Fecha de emisión: {formatDate(data.createdAt)}
          </p>

          <div className='mt-4 border-t pt-4'>
            <p className='font-semibold'>Firma del inspector:</p>
            <div className='mt-2 flex h-16 items-center justify-center rounded-md border text-gray-400'>
              {signed ? (
                <div className='flex items-center gap-2 text-green-600'>
                  <CheckCircle className='h-5 w-5' />
                  <span>Documento firmado electrónicamente</span>
                </div>
              ) : (
                <span>Pendiente de firma</span>
              )}
            </div>
          </div>
        </div>

        {/* Botón de descarga siempre visible */}
        <div className='mt-6 mb-4 flex justify-center'>
  	<button
    	  onClick={() => generatePDF(data)}
    	  className='rounded-md bg-black px-5 py-2 text-white hover:bg-gray-800 transition'
  	>
    	Descargar PDF generado
  	</button>
	</div>

      </div> 
    </div>  
  

            )}
