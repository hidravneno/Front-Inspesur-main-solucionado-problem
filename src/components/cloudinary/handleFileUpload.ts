// src/components/cloudinary/handleFileUpload.ts
import { uploadImageFromUrl } from './uploadImage'
import { uploadPdfFromUrl } from './uploadPdf'

interface CloudinaryConfig {
  cloudName: string
  apiKey: string
  apiSecret: string
}

interface FileToUpload {
  archivo: string
  tipo: string
  nombre: string
  folder?: string      // p.e. "expedientes/123"
  context?: string     // p.e. "fecha=...|localizacion=..."  (o "ubicacion")
  expedienteCodigo?: string
}

export async function handleFileUpload(
  file: FileToUpload,
  config: CloudinaryConfig
): Promise<string> {
  // destructuramos y renombramos la propiedad 'tipo' a fileType
  const { archivo: filePath, nombre: fileName, tipo: fileType } = file

  const options: { expedienteCodigo?: string; fecha?: string; localizacion?: string } = {}

  // prioridad: propiedad directa expedienteCodigo
  if (file.expedienteCodigo) {
    options.expedienteCodigo = file.expedienteCodigo
  } else if (file.folder) {
    const match = file.folder.match(/^expedientes\/(.+)$/)
    if (match) options.expedienteCodigo = match[1]
  }

  // parseamos context: aceptamos tanto 'localizacion' como 'ubicacion' (compatibility)
  if (file.context) {
    file.context.split('|').forEach((pair) => {
      const [k, v] = pair.split('=')
      if (!k || typeof v === 'undefined') return
      if (k === 'fecha') options.fecha = v
      if (k === 'localizacion') options.localizacion = v
      if (k === 'ubicacion' && !options.localizacion) options.localizacion = v // fallback
    })
  }

  // llamamos con options, que luego se pasarán a uploadToCloudinary
  if (fileType === 'application/pdf') {
    return uploadPdfFromUrl(filePath, fileName, config, options)
  } else if (fileType.startsWith('image/')) {
    return uploadImageFromUrl(filePath, fileName, config, options)
  } else {
    throw new Error('Formato de archivo no soportado. Solo PDF / imágenes.')
  }
}

