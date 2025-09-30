// uploadImage.ts 
import { uploadToCloudinary } from './utils'

export async function uploadImageFromUrl(
  fileUrl: string,
  fileName: string,
  config: {
    cloudName: string
    apiKey: string
    apiSecret: string
  },
  options?: {
    expedienteId?: string
    fecha?: string
    ubicacion?: string
  }
): Promise<string> {
  const response = await fetch(fileUrl)
  if (!response.ok) {
    throw new Error(`Error al obtener la imagen: ${response.statusText}`)
  }

  const blob = await response.blob()
  const file = new File([blob], fileName, { type: blob.type })

  return await uploadToCloudinary(file, fileName, config, options)
}

