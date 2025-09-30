// features/.../utils/UploadTomaDatos.tsx
import { handleFileUpload } from '@/components/cloudinary/handleFileUpload'
import { TomaDatos } from '@/features/expedientes/components/formularios/schemas/tomaDatos/TomaDeDatos'

interface UploadTomaDatosOptions {
  expedienteId?: string
  expedienteCodigo?: string
  fecha?: string | number | null
  localizacion?: string    // <-- usamos 'localizacion' (nombre final)
  // mantenemos compatibilidad con 'ubicacion' si te la siguen pasando
  ubicacion?: string
}

function toISOFecha(fecha?: string | number | null): string | undefined {
  if (fecha === undefined || fecha === null) return undefined
  const s = String(fecha).trim()
  // solo dígitos -> timestamp en s o ms
  if (/^\d+$/.test(s)) {
    const num = Number(s)
    // 10 dígitos => segundos, >10 => ms
    if (s.length <= 10) return new Date(num * 1000).toISOString()
    return new Date(num).toISOString()
  }
  // string parseable
  const d = new Date(s)
  if (!isNaN(d.getTime())) return d.toISOString()
  return undefined
}

export const UploadTomaDatos = async (
  documentos: TomaDatos['documentos'],
  options: UploadTomaDatosOptions
): Promise<TomaDatos['documentos'] | null> => {
  if (!documentos || documentos.length <= 0) return null

  // Preferimos expedienteCodigo, si existe y no es 'NA'
  const rawKey = options.expedienteCodigo ?? options.expedienteId ?? ''
  const expedienteKey = rawKey && rawKey !== 'NA' ? rawKey : undefined

  // Normalizamos fecha y localizacion
  const fechaISO = toISOFecha(options?.fecha)
  const localRaw = options?.localizacion ?? options?.ubicacion
  const localizacion = localRaw ? String(localRaw).replace(/[x×]/g, ',') : undefined

  const uploads: TomaDatos['documentos'] = []
  const baseConfig = {
    cloudName: import.meta.env.VITE_CLOUDINARY_CLOUD_NAME,
    apiKey: import.meta.env.VITE_CLOUDINARY_API_KEY,
    apiSecret: import.meta.env.VITE_CLOUDINARY_API_SECRET,
  }

  for (const doc of documentos) {
    // ignorar si no hay archivo
    if (!doc.archivo) continue
    // ignorar si ya está en Cloudinary
    if (doc.archivo.startsWith('https://res.cloudinary.com')) continue

    try {
      const { tomasDatosId, id, ...file } = doc // file: archivo (blob/URL), tipo, nombre, ...

      // Montamos context
      const contextParts: string[] = []
      if (fechaISO) contextParts.push(`fecha=${fechaISO}`)
      if (localizacion) contextParts.push(`localizacion=${localizacion}`)

      const fileToUpload = {
        ...file,
        expedienteCodigo: expedienteKey || undefined,
        folder: expedienteKey ? `expedientes/${expedienteKey}` : undefined,
        context: contextParts.length > 0 ? contextParts.join('|') : undefined,
      }

      console.log('Uploading fileToUpload:', fileToUpload) // debug opcional

      // handleFileUpload puede devolver un string (secure_url) o el objeto completo de Cloudinary
      const uploadResult = await handleFileUpload(fileToUpload as any, baseConfig)

      // Normalizamos la URL a string
      let secureUrlStr: string
      if (typeof uploadResult === 'string') {
        secureUrlStr = uploadResult
      } else if (uploadResult && typeof uploadResult === 'object') {
        // Cloudinary responde normalmente con secure_url, pero dejamos varios fallback keys
        secureUrlStr =
          (uploadResult as any).secure_url ||
          (uploadResult as any).secureUrl ||
          (uploadResult as any).url ||
          (uploadResult as any).secureURL ||
          JSON.stringify(uploadResult) // fallback: stringify por si acaso
      } else {
        throw new Error('Respuesta de subida inválida')
      }

      uploads.push({
        id,
        archivo: secureUrlStr,
        tipo: (file as any).tipo,
        nombre: (file as any).nombre,
        tomasDatosId,
      })
    } catch (error) {
      console.error('Error uploading to Cloudinary:', error)
      // No detenemos el proceso: añadimos el documento original para que el UI lo muestre como fallo
      uploads.push({
        ...doc,
      } as any)
    }
  }

  return uploads.length > 0 ? uploads : null
}

export default UploadTomaDatos

