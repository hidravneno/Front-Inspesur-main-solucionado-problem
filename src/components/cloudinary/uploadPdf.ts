// uploadPdf.ts
import { uploadToCloudinary } from './utils'

export const uploadPdfFromUrl = async (
  fileUrl: string,
  fileName: string,
  config: { cloudName: string; apiKey: string; apiSecret: string },
  options?: { expedienteCodigo?: string; fecha?: string; ubicacion?: string }
): Promise<string> => {
  const response = await fetch(fileUrl)
  if (!response.ok) throw new Error(`Error fetching: ${response.statusText}`)
  const blob = await response.blob()
  const file = new File([blob], fileName, { type: 'application/pdf' })
  return uploadToCloudinary(file, fileName, config, options)
}

// uploadImage.ts -> idéntico pero con tipo del blob

