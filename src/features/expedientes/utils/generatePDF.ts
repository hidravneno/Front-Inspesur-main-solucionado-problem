/* eslint-disable */
// @ts-nocheck
import { jsPDF } from 'jspdf'
import autoTable from 'jspdf-autotable'
import { identificacionEquiposMedidaUtilizados } from '@/features/expedientes/components/formularios/data/identificacion-equipos-medida-utilizados'
import {
  ResultadoMedidaRealizada,
  resultadoMedidasRealizadasAscensoresLentos,
  resultadoMedidasRealizadasAscensoresRapidos,
} from '@/features/expedientes/components/formularios/data/resultado-medidas-realizadas'
import { Expediente } from '@/features/expedientes/formularios/schemas/expedientes/Expediente'

export const formatDate = (dateString: string) => {
  if (!dateString) return 'No disponible'
  try {
    return new Date(dateString).toLocaleDateString('es-ES', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    })
  } catch {
    return dateString
  }
}

export const formatTimestamp = (timestamp: number) => {
  if (!timestamp) return 'No disponible'
  try {
    return new Date(timestamp).toLocaleDateString('es-ES', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    })
  } catch {
    return 'Fecha inválida'
  }
}



const formatFullDateTime = (timestamp?: number | null) => {
  if (!timestamp) return 'No especificada'
  const date = new Date(timestamp)
  return date.toLocaleDateString('es-ES') + ' ' + date.toLocaleTimeString('es-ES')
}

const calcularDuracion = (inicio?: number | null, fin?: number | null) => {
  if (!inicio || !fin) return 'No especificada'
  const diff = fin - inicio
  if (diff <= 0) return 'Fechas inválidas'
  const totalSeconds = Math.floor(diff / 1000)
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = totalSeconds % 60
  return `${minutes.toString().padStart(2, '0')}:${seconds
    .toString()
    .padStart(2, '0')} (min:seg)`
}


async function urlToBase64(url: string): Promise<string> {
  const response = await fetch(url, { mode: "cors" })
  if (!response.ok) {
    throw new Error(`No se pudo descargar la imagen ${url}`)
  }
  const blob = await response.blob()
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onloadend = () => resolve(reader.result as string)
    reader.onerror = reject
    reader.readAsDataURL(blob)
  })
}


export const generatePDF = async (data: Expediente) => {
  const resultadoMedidasRealizadas =
    data.tipoAscensor === 'lenta'
      ? resultadoMedidasRealizadasAscensoresLentos
      : resultadoMedidasRealizadasAscensoresRapidos

  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  })

  // Add font
  // Remove addFont calls as jsPDF includes default fonts
  pdf.setFont('helvetica', 'normal')
  pdf.setFont('helvetica', 'bold')

  // PDF dimensions
  const pageWidth = 210
  const pageHeight = 297
  const margin = 15
  const contentWidth = pageWidth - margin * 2

  // Cargar la imagen desde public/logo.png (o la ruta que corresponda)
  const loadImageAsBase64 = async (url: string) => {
    try {
      const response = await fetch(url)
      if (!response.ok) throw new Error('No se pudo cargar la imagen')
      const blob = await response.blob()
      return await new Promise<string>((resolve, reject) => {
        const reader = new FileReader()
        reader.onloadend = () => resolve(reader.result as string)
        reader.onerror = reject
        reader.readAsDataURL(blob)
      })
    } catch (e) {
      console.warn('No se pudo cargar la imagen de marca de agua:', e)
      return null
    }
  }

  // Usa la ruta pública (ajusta si tu logo está en otra carpeta)
  const watermarkImage = await loadImageAsBase64('images/logo.png')

  // Función para añadir la marca de agua solo si la imagen existe
  const addWatermark = () => {
    if (
      !watermarkImage ||
      typeof watermarkImage !== 'string' ||
      !watermarkImage.startsWith('data:image/png;base64,')
    ) {
      // No intentar añadir la imagen si no es un PNG válido
      return
    }
    pdf.setGState(new pdf.GState({ opacity: 0.2 }))
    const imgWidth = 150
    const imgHeight = 150
    const centerX = (pageWidth - imgWidth) / 2
    const centerY = (pageHeight - imgHeight) / 2

    pdf.addImage(watermarkImage, 'PNG', centerX, centerY, imgWidth, imgHeight)
    pdf.setGState(new pdf.GState({ opacity: 1 }))
  }

  addWatermark()

  // Helper function to check if a new page is needed
  const checkNewPage = (currentY, offset = 60) => {
    if (currentY > pageHeight - offset) {
      pdf.addPage()
      addWatermark()
      return margin
    }
    return currentY
  }

  // Helper functions for PDF generation
  const addText = (text, x, y, options = {}) => {
    const defaultOptions = { align: 'left', fontSize: 10 }
    const opts = { ...defaultOptions, ...options }
    pdf.setFontSize(opts.fontSize)
    pdf.text(text, x, y, { align: opts.align })
  }

  const addTitle = (text, y) => {
    pdf.setFont('helvetica', 'bold')
    pdf.setFontSize(16)
    pdf.text(text, pageWidth / 2, y, { align: 'center' })
    pdf.setFont('helvetica', 'normal')
    return y + 8
  }

  const addSectionTitle = (text, y) => {
    pdf.setFont('helvetica', 'bold')
    pdf.setFontSize(12)
    pdf.text(text, margin, y)
    pdf.line(margin, y + 2, pageWidth - margin, y + 2)
    pdf.setFont('helvetica', 'normal')
    return y + 8
  }

  const addField = (label, value, x, y) => {
    pdf.setFont('helvetica', 'bold')
    pdf.setFontSize(9)
    pdf.text(label, x, y)
    pdf.setFont('helvetica', 'normal')
    pdf.setFontSize(9)
    pdf.text(value || 'No especificado', x, y + 5)
    return y + 10
  }

// Start PDF generation
let y = margin

// Añadir código de documento según tipo de ascensor
const codigoDocumento =
  data.tipoAscensor === 'normal'
    ? 'PROI-01-D2 Rev.1 14/06/2025'
    : 'PROI-01-D1 Rev.1 14/06/2025'

// Color gris claro
pdf.setTextColor(120, 120, 120)
pdf.setFont('helvetica', 'normal')
pdf.setFontSize(9)

// Escribe alineado a la izquierda
pdf.text(codigoDocumento, margin, y)
pdf.setTextColor(0, 0, 0) // Restablece el color a negro para lo siguiente
y += 8


// Header principal
y = addTitle('HOJA DE TOMA DE DATOS', y)

// Línea con el código de expediente
addText(
  `Expediente: ${data.codigo || data.id.substring(0, 8)}`,
  pageWidth / 2,
  y,
  {
    align: 'center',
    fontSize: 10,
  }
)

y += 15


  // Client Information
  y = addSectionTitle('Datos del Cliente', y)
  const clientCol1 = margin
  const clientCol2 = margin + contentWidth / 2

  y = addField('Nombre:', data.cliente?.nombre, clientCol1, y)
  y = Math.max(
    addField('NIF:', data.cliente?.nifCliente, clientCol2, y - 10),
    y
  )

  const initialY = y
  y = addField('Dirección:', data.cliente?.direccion, clientCol1, y)
  y = Math.max(
    addField('Población:', data.cliente?.poblacion, clientCol2, initialY),
    y
  )

  const initialY2 = y
  y = addField('Teléfono:', data.cliente?.telefono1, clientCol1, y)
  y = Math.max(
    addField('Email:', data.cliente?.contacto, clientCol2, initialY2),
    y
  )

  y += 5

  // Installation Information
  y = addSectionTitle('Datos de la Instalación', y)
  const instCol1 = margin
  const instCol2 = margin + contentWidth / 2

  const initialY3 = y
  y = addField('RAE:', data.instalacion?.raeInstalacion, instCol1, y)
  y = Math.max(
    addField(
      'Fecha Inspección:',
      data.instalacion?.fechaInspeccion,
      instCol2,
      initialY3
    ),
    y
  )

  const initialY4 = y
  y = addField(
    'Tipo Inspección:',
    data.instalacion?.tipoInspeccion,
    instCol1,
    y
  )
  y = Math.max(
    addField(
      'Tipo Ascensor:',
      data.tipoAscensor === 'lenta' ? 'Velocidad lenta' : 'Velocidad normal',
      instCol2,
      initialY4
    ),
    y
  )

  y += 5

  // Información adicional del expediente// Datos del Ascensor
  if (data.datosExpediente?.estadoFechasExpediente) {
    y = addSectionTitle('Información Adicional del Expediente', y)

    const expedienteCol1 = margin
    const expedienteCol2 = margin + contentWidth / 2

    const initialY13 = y
    y = addField(
      'Fecha Renovación:',
      formatTimestamp(
        data.datosExpediente.estadoFechasExpediente.fechaProximaInspeccion
      ),
      expedienteCol1,
      y
    )
    y = Math.max(
      addField(
        'Fecha Inspección:',
        formatTimestamp(
          data.datosExpediente.estadoFechasExpediente.fechaInspeccion
        ),
        expedienteCol2,
        initialY13
      ),
      y
    )

    const initialY14 = y
    y = addField(
      'Fecha Límite Corrección:',
      formatTimestamp(
        data.datosExpediente.estadoFechasExpediente.fechaLimiteCorreccion
      ),
      expedienteCol1,
      y
    )
    y = Math.max(
      addField(
        'Fecha Próxima Inspección:',
        formatTimestamp(
          data.datosExpediente.estadoFechasExpediente.fechaProximaInspeccion
        ),
        expedienteCol2,
        initialY14
      ),
      y
    )

    y += 5

    if (data.datosExpediente.observaciones) {
  y = checkNewPage(y)

  pdf.setFont('helvetica', 'bold')
  pdf.setFontSize(9)
  pdf.text('Observaciones:', margin, y)
  y += 5

  pdf.setFont('helvetica', 'normal')
  const obsLines = pdf.splitTextToSize(data.datosExpediente.observaciones, contentWidth)
  
  obsLines.forEach((line) => {
    if (y > pageHeight - margin) {
      pdf.addPage()
      addWatermark()
      y = margin
    }
    pdf.text(line, margin, y)
    y += 5
  })

  y += 2
}
}
  
  
 // Sesiones de Trabajo Manuales
if (data.datosExpediente?.sesionesTrabajoManuales) {
  y = addSectionTitle('Sesiones de Trabajo Manuales', y)

  const trabajoCol1 = margin
  const trabajoCol2 = margin + contentWidth / 2

  const {
    fechaInicio,
    fechaFinal,
    direccionInicio,
    direccionFinal,
  } = data.datosExpediente.sesionesTrabajoManuales

  const fechaInicioStr = formatFullDateTime(fechaInicio)
  const fechaFinalStr = formatFullDateTime(fechaFinal)
  const duracionStr = calcularDuracion(fechaInicio, fechaFinal)

  y = addField('Fecha Inicio:', fechaInicioStr, trabajoCol1, y)
  y = Math.max(addField('Fecha Final:', fechaFinalStr, trabajoCol2, y - 10), y)

  y = addField(
    'Dirección Inicio:',
    direccionInicio || 'No especificada',
    trabajoCol1,
    y
  )
  y = Math.max(
    addField(
      'Dirección Final:',
      direccionFinal || 'No especificada',
      trabajoCol2,
      y - 10
    ),
    y
  )

  y = addField('Duración:', duracionStr, trabajoCol1, y)

  y += 5
}

// Notas del expediente
y = addSectionTitle('Notas del Expediente', y)

const notasTexto = data.tomaDatos?.notas?.texto?.trim()



y = checkNewPage(y)

pdf.setFont('helvetica', 'normal')
pdf.setFontSize(9)


const textoMostrar = notasTexto
  ? notasTexto
  : 'No hay notas en este expediente.'

const lineHeight = 5
const maxLineWidth = contentWidth
const lines = pdf.splitTextToSize(textoMostrar, maxLineWidth)

lines.forEach((line) => {
  if (y > pageHeight - margin) {
    pdf.addPage()
    addWatermark()
    y = margin
  }
  pdf.text(line, margin, y)
  y += lineHeight
})
y += 3


// Inspección Anterior
if (data.instalacion?.inspeccionAnterior) {
  y = addSectionTitle('Inspección Anterior', y)

  const inspeccionCol1 = margin
  const inspeccionCol2 = margin + contentWidth / 2

  const inspeccion = data.instalacion.inspeccionAnterior

  const initialY15 = y
  y = addField(
    'Nº Certificado:',
    inspeccion.numCertificado,
    inspeccionCol1,
    y
  )
  y = Math.max(
    addField(
      'Aportado:',
      inspeccion.aportado,
      inspeccionCol2,
      initialY15
    ),
    y
  )

  const initialY16 = y
  y = addField(
    'Fecha Inspección Anterior:',
    inspeccion.fechaInspeccionAnterior,
    inspeccionCol1,
    y
  )
  y = Math.max(
    addField(
      '¿Existían defectos leves?',
      inspeccion.existenciaDefectosLeves,
      inspeccionCol2,
      initialY16
    ),
    y
  )

  if (inspeccion.especificarDefectosLeves) {
    y = addField(
      'Especificación defectos leves:',
      inspeccion.especificarDefectosLeves,
      inspeccionCol1,
      y
    )
  }

  y += 5
}
  
  
  
  y = checkNewPage(y)
  

// Resultado de la Inspección
if (data.instalacion?.resultadoInspeccion) {
  y = addSectionTitle('Resultado de la Inspección', y)

  const col1X = margin
  const col2X = margin + contentWidth / 2

  const initialY = y
  y = addField(
    'Inspector:',
    data.instalacion.resultadoInspeccion.nombreInspector,
    col1X,
    y
  )

  

    // Resultado
  const resultadoRaw =
    data.instalacion.resultadoInspeccion.resultadoInspeccion || 'No especificado'

  const detalleRaw =
    data.instalacion.resultadoInspeccion.desfavorableDetalle || ''

 

  // Mostrar resultado con detalle si es desfavorable
const desfavorableDetalle =
  data.instalacion.resultadoInspeccion.desfavorableDetalle

const mapDesfavorableDetalle = (detalle) => {
  switch (detalle) {
    case 'con_defectos_graves':
      return 'Con defectos graves'
    case 'con_defectos_muy_graves':
      return 'Con defectos muy graves'
    case 'con_defectos_graves_no_corregidos':
      return 'Con defectos graves no corregidos'
    default:
      return detalle?.replace(/_/g, ' ') || ''
  }
}

let resultadoTexto = ''

if (resultadoRaw === 'favorable') {
  const leves = data.instalacion?.inspeccionAnterior?.existenciaDefectosLeves?.toLowerCase()
  if (leves === 'sí' || leves === 'si') {
    resultadoTexto = 'Favorable (Con defectos leves)'
  } else if (leves === 'no') {
    resultadoTexto = 'Favorable (Sin defectos leves)'
  } else {
    resultadoTexto = 'Favorable'
  }
} else {
  resultadoTexto = `Desfavorable${
    desfavorableDetalle ? ` (${mapDesfavorableDetalle(desfavorableDetalle)})` : ''
  }`
}


pdf.setFont('helvetica', 'bold')
pdf.setFontSize(9)
pdf.text('Resultado:', col1X, y)

pdf.setTextColor(resultadoRaw === 'favorable' ? 0 : 220, resultadoRaw === 'favorable' ? 128 : 0, 0)
pdf.setFont('helvetica', 'normal')
pdf.text(resultadoTexto, col1X + 25, y)
pdf.setTextColor(0, 0, 0)

y += 10


// Diccionario con las medidas de seguridad
const medidasCatalogo = {
  1: '1. NIVELACIÓN DEFICIENTE',
  2: '2. PROTECCIÓN CONTRA EL CIERRE DE PUERTAS DE CABINA',
  3: '4. COMUNICACIÓN BIDIRECCIONAL DE CABINA',
  4: '5. SUSTITUCIÓN DE GUÍAS',
  5: '6. DISPOSITIVOS DE CONTROL DE CARGA',
  6: '7. CONTRAPESO',
}

// ANEXO
if (data.instalacion?.medidasMinimas?.adjuntarAnexo) {
  y = checkNewPage(y)
  y = addSectionTitle('Anexo VII - Medidas de Seguridad a Implantar', y)

  const col1 = margin

  y = addField(
    '',
    'Conforme al R.D. 355/2024, se han identificado medidas de seguridad pendientes de implantación en el ascensor.',
    col1,
    y
  )

  y = addField(
    'Observación:',
    '"SE ADJUNTA ANEXO I CON LAS MEDIDAS DE SEGURIDAD A IMPLANTAR SEGÚN EL ANEXO VII, DEL R.D. 355/2024".',
    col1,
    y
  )

  const fechaDeteccion = data.instalacion.medidasMinimas.fecha || 'No especificada'
  y = addField('Fecha de detección:', fechaDeteccion, col1, y)

  const medidas = data.instalacion.medidasMinimas.medidas || []
  if (medidas.length > 0) {
    y = checkNewPage(y)
    pdf.setFont('helvetica', 'bold')
    pdf.text('Medidas seleccionadas:', col1, y)
    y += 6  // Espacio reducido
    pdf.setFont('helvetica', 'normal')

    medidas.forEach((id) => {
      const descripcion = medidasCatalogo[id] || `Medida ID: ${id}`
      y = checkNewPage(y)
      pdf.text(`• ${descripcion}`, col1 + 5, y)
      y += 4  // Espacio ajustado entre líneas
    })
  }

  y += 2  // Espacio final ajustado
}






  // Comentarios
  if (data.instalacion.resultadoInspeccion.comentariosIncidencias) {
    const commentLines = pdf.splitTextToSize(
      data.instalacion.resultadoInspeccion.comentariosIncidencias,
      contentWidth - margin * 2
    )
    pdf.setFont('helvetica', 'bold')
    pdf.text('Comentarios:', col1X, y)
    pdf.setFont('helvetica', 'normal')
    pdf.text(commentLines, col1X, y + 5)
    y += 5 + commentLines.length * 5
  } else {
    y += 10
  }

  y += 5
}

  // Check if we need a new page for comprobaciones
  y = checkNewPage(y)

  // Datos del Ascensor
if (data.instalacion?.ascensor) {
  y = addSectionTitle('Datos del Ascensor', y)
  const ascCol1 = margin
  const ascCol2 = margin + contentWidth / 2

  const initialY5 = y
  y = addField('Titular:', data.instalacion.ascensor.titular, ascCol1, y)
  y = Math.max(
    addField(
      'Emplazamiento:',
      data.instalacion.ascensor.emplazamiento,
      ascCol2,
      initialY5
    ),
    y
  )

  const initialY6 = y
  y = addField(
    'Tipo Edificio:',
    data.instalacion.ascensor.tipoEdificio,
    ascCol1,
    y
  )
  y = Math.max(
    addField(
      'Marca/Fabricante:',
      data.instalacion.ascensor.marcaFabricante,
      ascCol2,
      initialY6
    ),
    y
  )

  const initialY7 = y
  y = addField(
    'Empresa Conservadora:',
    data.instalacion.ascensor.empresaConservadora,
    ascCol1,
    y
  )
  y = Math.max(
    addField(
      'Fecha Puesta en Servicio:',
      data.instalacion.ascensor.fechaPuestaServicio,
      ascCol2,
      initialY7
    ),
    y
  )

  y += 5

  // ACTUALIZACIÓN 2 Julio - Nuevos campos
  const initialY_extra = y
  y = addField('Población:', data.instalacion.ascensor.poblacion, ascCol1, y)
  y = Math.max(
    addField(
      'Empresa Instaladora:',
      data.instalacion.ascensor.empresaInstaladora,
      ascCol2,
      initialY_extra
    ),
    y
  )

  const initialY_extra2 = y
  y = addField('CIF Conservadora:', data.instalacion.ascensor.cifConservadora, ascCol1, y)
  y = Math.max(
    addField(
      'Legislación / Normativa:',
      [
        data.instalacion.ascensor.legislacion,
        data.instalacion.ascensor.normativaAplicacion,
        data.instalacion.ascensor.normaArmonizada
          ? `(${data.instalacion.ascensor.normaArmonizada})`
          : null,
      ]
        .filter(Boolean)
        .join(' '),
      ascCol2,
      initialY_extra2
    ),
    y
  )

  y += 5
}


  // Check if we need a new page for comprobaciones
  y = checkNewPage(y)

  // Technical Characteristics if available
  if (data.instalacion?.caracteristicasTecnicas) {
  y = addSectionTitle('Características Técnicas', y)
  const tecCol1 = margin
  const tecCol2 = margin + contentWidth / 2

  const initialY8 = y
  y = addField(
    'Accionamiento:',
    data.instalacion.caracteristicasTecnicas.accionamiento,
    tecCol1,
    y
  )
  y = Math.max(
    addField(
      'Cuarto de Máquinas:',
      data.instalacion.caracteristicasTecnicas.cuartoMaquinas,
      tecCol2,
      initialY8
    ),
    y
  )

  const initialY9 = y
  y = addField(
    'Cuarto de Poleas:',
    data.instalacion.caracteristicasTecnicas.cuartoPoleas,
    tecCol1,
    y
  )
  y = Math.max(
    addField(
      'Recinto:',
      data.instalacion.caracteristicasTecnicas.recinto,
      tecCol2,
      initialY9
    ),
    y
  )

  const initialY10 = y
  y = addField(
    'Capacidad (personas):',
    data.instalacion.caracteristicasTecnicas.numPersonas?.toString(),
    tecCol1,
    y
  )
  y = Math.max(
    addField(
      'Carga Nominal (kg):',
      data.instalacion.caracteristicasTecnicas.cargaNominal?.toString(),
      tecCol2,
      initialY10
    ),
    y
  )

  const initialY11 = y
  y = addField(
    'Número de Paradas:',
    data.instalacion.caracteristicasTecnicas.numParadas?.toString(),
    tecCol1,
    y
  )
  y = Math.max(
    addField(
      'Recorrido (m):',
      data.instalacion.caracteristicasTecnicas.recorrido?.toString(),
      tecCol2,
      initialY11
    ),
    y
  )

  const initialY12 = y
  y = addField(
    'Velocidad Nominal (m/s):',
    data.instalacion.caracteristicasTecnicas.velocidadNominal?.toString(),
    tecCol1,
    y
  )
  y = Math.max(
    addField(
      'Tipo Puertas Cabina:',
      data.instalacion.caracteristicasTecnicas.tipoPuertasCabina,
      tecCol2,
      initialY12
    ),
    y
  )

  const initialY13 = y
  y = addField(
    'Tipo Puertas Piso:',
    data.instalacion.caracteristicasTecnicas.tipoPuertasPiso,
    tecCol1,
    y
  )
  y = Math.max(
    addField(
      'Cables / Cintas / Otros:',
      data.instalacion.caracteristicasTecnicas.cables,
      tecCol2,
      initialY13
    ),
    y
  )

  y += 5
}


  // Check if we need a new page for comprobaciones
  y = checkNewPage(y)

  // Resultados de Medidas Realizadas (Tabla)
  y = addSectionTitle('Resultados de Medidas Realizadas', y)
  const medidasRealizadas = resultadoMedidasRealizadas.map((medida) => ({
    Concepto: medida.label,
    Medidas:
      data.instalacion?.resultadosMedidasRealizadas?.[
        medida.value.split(
          '.'
        )[1] as keyof typeof data.instalacion.resultadosMedidasRealizadas
      ] || 'No especificada',
    Unidad: medida.unit || '',
  }))

  if (medidasRealizadas.length > 0) {
    autoTable(pdf, {
      startY: y,
      head: [['Concepto', 'Medidas', 'Unidad']],
      body: medidasRealizadas.map((row) => [
        row.Concepto,
        { content: row.Medidas, styles: { textColor: [50, 50, 50] } },
        row.Unidad,
      ]),
      margin: { left: margin, right: margin },
      styles: { fontSize: 9, cellPadding: 2 },
      headStyles: {
        fillColor: [220, 220, 220],
        textColor: [50, 50, 50],
        fontStyle: 'bold',
      },
    })
    y = pdf.lastAutoTable.finalY + 10
  }

  // Check if we need a new page for comprobaciones
  y = checkNewPage(y)

  // Identificación de Equipos de Medida Utilizados (Tabla)
  y = addSectionTitle('Identificación de Equipos de Medida Utilizados', y)
  const equiposMedida = identificacionEquiposMedidaUtilizados.map((equipo) => ({
    Denominacion: equipo.label,
    Codigo:
      data.instalacion?.identificacionEquiposMedidaUtilizados?.[
        equipo.value.split(
          '.'
        )[1] as keyof typeof data.instalacion.identificacionEquiposMedidaUtilizados
      ] || 'No especificado',
  }))

  if (equiposMedida.length > 0) {
    autoTable(pdf, {
      startY: y,
      head: [['Denominación', 'Código']],
      body: equiposMedida.map((row) => [
        row.Denominacion,
        { content: row.Codigo, styles: { textColor: [50, 50, 50] } },
      ]),
      margin: { left: margin, right: margin },
      styles: { fontSize: 9, cellPadding: 2 },
      columnStyles: {
        0: { cellWidth: 120 },
        1: { cellWidth: 60 },
      },
      headStyles: {
        fillColor: [220, 220, 220],
        textColor: [50, 50, 50],
        fontStyle: 'bold',
      },
    })
    y = pdf.lastAutoTable.finalY + 10
  }

  // Check if we need a new page for comprobaciones
  y = checkNewPage(y)

  // Comprobaciones realizadas (Tabla)
  y = addSectionTitle('Comprobaciones realizadas', y)
  const comprobacionesRealizadas = data.tomaDatos?.comprobaciones?.map(
    (comp) => ({
      Grupo: comp.nombre,
      Detalles: comp.comprobacionesDetalle.map((det) => ({
        Comprobación: det.nombre,
        Estado:
          det.estado === 'F'
            ? 'Favorable'
            : det.estado === 'D'
              ? 'Desfavorable'
              : 'No Aplica',
        EstadoColor:
          det.estado === 'F'
            ? [0, 128, 0] // Green for Favorable
            : det.estado === 'D'
              ? [220, 0, 0] // Red for Desfavorable
              : [128, 128, 128], // Gray for No Aplica
      })),
    })
  )

  if (comprobacionesRealizadas) {
    comprobacionesRealizadas.forEach((grupo) => {
      // Add group title
      autoTable(pdf, {
        startY: y,
        head: [
          [
            {
              content: grupo.Grupo,
              styles: {
                halign: 'left',
                fillColor: [240, 240, 240],
                textColor: [50, 50, 50],
                fontStyle: 'bold',
              },
            },
          ],
        ],
        theme: 'plain',
        margin: { left: margin, right: margin },
      })

      y = pdf.lastAutoTable.finalY + 2

      // Add table for group details with fixed column widths
      autoTable(pdf, {
        startY: y,
        head: [['Comprobación', 'Estado']],
        body: grupo.Detalles.map((detalle) => [
          detalle.Comprobación,
          {
            content: detalle.Estado,
            styles: { textColor: detalle.EstadoColor },
          },
        ]),
        margin: { left: margin, right: margin },
        styles: { fontSize: 9, cellPadding: 2 },
        columnStyles: {
          0: { cellWidth: 120 },
          1: { cellWidth: 60 },
        },
        headStyles: {
          fillColor: [220, 220, 220],
          textColor: [50, 50, 50],
          fontStyle: 'bold',
        },
      })

      y = pdf.lastAutoTable.finalY + 10
    })
  }

  // Check if we need a new page for defects
  y = checkNewPage(y)

  // Defectos Detectados (Tabla)
  y = addSectionTitle('Defectos Detectados', y)
  const defectosDetectados = data.tomaDatos?.comprobaciones
    ?.filter((comp) =>
      comp.comprobacionesDetalle.some((det) => det.estado === 'D')
    )
    .map((comp) => ({
      Grupo: comp.nombre,
      Defectos: comp.comprobacionesDetalle
        .filter((det) => det.estado === 'D')
        .map((det) => ({
          Defecto: det.nombre,
          Comentarios:
            det.defectosDetalle
              ?.map(
                (def) =>
                  `${def.defecto}${def.comentario ? `: ${def.comentario}` : ''}`
              )
              .join('\n') || 'Sin detalles',
        })),
    }))

  if (defectosDetectados) {
    defectosDetectados.forEach((grupo) => {
      // Add group title
      autoTable(pdf, {
        startY: y,
        head: [
          [
            {
              content: grupo.Grupo,
              styles: {
                halign: 'left',
                fillColor: [240, 240, 240],
                textColor: [50, 50, 50],
                fontStyle: 'bold',
              },
            },
          ],
        ],
        theme: 'plain',
        margin: { left: margin, right: margin },
      })

      y = pdf.lastAutoTable.finalY + 2

      // Add table for defects with fixed column widths
      autoTable(pdf, {
        startY: y,
        head: [['Defecto', 'Comentarios']],
        body: grupo.Defectos.map((defecto) => [
          defecto.Defecto,
          defecto.Comentarios,
        ]),
        margin: { left: margin, right: margin },
        styles: { fontSize: 9, cellPadding: 2 },
        columnStyles: {
          0: { cellWidth: 100 }, // Fixed width for "Defecto"
          1: { cellWidth: 80 }, // Fixed width for "Comentarios"
        },
        headStyles: {
          fillColor: [220, 220, 220],
          textColor: [50, 50, 50],
          fontStyle: 'bold',
        },
      })

      y = pdf.lastAutoTable.finalY + 10
    })
  }





// Añadir sección de imágenes de toma de datos
// Añadir sección de imágenes de toma de datos
const imagenes = data.tomaDatos?.documentos?.filter((doc) => {
  const nombre = doc.nombre?.toLowerCase() || ''
  return ['.jpg', '.jpeg', '.png'].some((ext) => nombre.endsWith(ext))
}) || []

if (imagenes.length > 0) {
  y = checkNewPage(y, 80)
  y = addSectionTitle('Imágenes de la Toma de Datos', y)

  const cols = 2               // número de columnas
const padding = 5            // espacio entre imágenes
const thumbWidth = (contentWidth - (cols - 1) * padding) / cols

let colIndex = 0
let rowHeight = 0            // altura máxima de la fila actual

for (const imagen of imagenes) {
  try {
    if (!imagen.archivo) continue

    const base64 = await urlToBase64(imagen.archivo)
    const format = imagen.nombre?.toLowerCase().endsWith(".png") ? "PNG" : "JPEG"

    const imgProps = pdf.getImageProperties(base64)
    const aspectRatio = imgProps.height / imgProps.width
    const thumbHeight = thumbWidth * aspectRatio

    // Coordenadas de esta miniatura
    const x = margin + colIndex * (thumbWidth + padding)
    const yPos = y

    pdf.addImage(base64, format, x, yPos, thumbWidth, thumbHeight)

    // Actualizamos altura máxima de la fila
    rowHeight = Math.max(rowHeight, thumbHeight)

    colIndex++

    // Si completamos la fila → saltamos a la siguiente
    if (colIndex === cols) {
      colIndex = 0
      y += rowHeight + 10   // salto de fila
      rowHeight = 0

      // Verificar si cabe en la página
      y = checkNewPage(y, 80)
    }
  } catch (error) {
    console.warn(`Error al procesar imagen ${imagen.nombre}:`, error)
  }
}

// Si quedó una fila incompleta → avanzar para no pisar contenido
if (colIndex !== 0) {
  y += rowHeight + 10
}






}


  // Footer
  // Check if we need a new page for comprobaciones
  y = checkNewPage(y)

  // Add footer content
  autoTable(pdf, {
    startY: y,
    body: [
      [
        //{
          //content: 'Este documento es un certificado oficial de inspección.',
         // styles: {
            //halign: 'center',
            //fontSize: 9,
          //},
        //},
      ],
      [
        {
          content: `Fecha de emisión: ${formatDate(data.createdAt)}`,
          styles: {
            halign: 'center',
            fontSize: 9,
          },
        },
      ],
    ],
    theme: 'plain',
    styles: {
      cellPadding: 1,
    },
    margin: { left: margin, right: margin },
  })

  y = (pdf as any).lastAutoTable.finalY + 5

  // Add signature section
  autoTable(pdf, {
    startY: y,
    body: [
      [
        {
          content: 'Firma del inspector:',
          styles: {
            halign: 'center',
            fontStyle: 'bold',
            fontSize: 10,
          },
        },
      ],
    ],
    theme: 'plain',
    margin: { left: margin, right: margin },
  })

  y = (pdf as any).lastAutoTable.finalY + 2

  // Add signature box
  autoTable(pdf, {
    startY: y,
    body: [
      [
        {
          content: 'Documento firmado electrónicamente',
          styles: {
            halign: 'center',
            fontSize: 10,
            textColor: [128, 128, 128],
            minCellHeight: 20,
          },
        },
      ],
    ],
    theme: 'plain',
    styles: {
      cellPadding: 8,
    },
    margin: { left: margin + 30, right: margin + 30 },
  })

  // Descargar PDF

  pdf.save(
    `Expediente_${data.codigo || data.id.substring(0, 8)}_sin_firmar.pdf`
  )
}
