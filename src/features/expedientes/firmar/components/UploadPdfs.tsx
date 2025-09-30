import { handleFileUpload } from '@/components/cloudinary/handleFileUpload'
import { PdfFile } from './PdfAttachment'

interface UploadPdfsOptions {
  expedienteId: string
  fecha?: string
  ubicacion?: string
}

export const UploadPdfs = async (
  files: PdfFile[],
  options: UploadPdfsOptions
) => {
  if (files.length <= 0) return

  const { expedienteId, fecha, ubicacion } = options
  const uploads: PdfFile[] = []

  const config = {
    cloudName: import.meta.env.VITE_CLOUDINARY_CLOUD_NAME,
    apiKey: import.meta.env.VITE_CLOUDINARY_API_KEY,
    apiSecret: import.meta.env.VITE_CLOUDINARY_API_SECRET,
  }

  for (const file of files) {
    if (!file.url) continue
    if (file.cloudinaryUrl?.startsWith('https://res.cloudinary.com')) continue

    const fileToUpload = {
      archivo: file.url,
      tipo: file.file.type, // mejor que hardcodear "application/pdf"
      nombre: file.file.name, // <-- aquí estaba el error
      folder: `expedientes/${expedienteId}`,
      context: [
        fecha ? `fecha=${fecha}` : null,
        ubicacion ? `ubicacion=${ubicacion}` : null,
      ]
        .filter(Boolean)
        .join('|'),
    }

    try {
      const secureUrl = await handleFileUpload(fileToUpload, config)
      uploads.push({
        ...file,
        cloudinaryUrl: secureUrl,
        status: 'success',
      })
    } catch (error) {
      console.error('Error uploading to Cloudinary:', error)
      uploads.push({ ...file, status: 'error' })
    }
  }

  return uploads
}


