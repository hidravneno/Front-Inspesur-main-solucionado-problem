// src/components/cloudinary/utils.ts
import CryptoJS from 'crypto-js'

/**
 * Normaliza varios formatos de fecha a ISO string (UTC).
 * Acepta:
 *  - timestamps en segundos (10 dígitos) o ms (13+ dígitos)
 *  - strings parseables por Date
 *  - ya ISO strings
 */
function toISOFecha(fecha?: string | number | null): string | undefined {
  if (fecha === undefined || fecha === null) return undefined
  const s = String(fecha).trim()
  if (/^\d+$/.test(s)) {
    const num = Number(s)
    // 10 dígitos -> segundos
    if (s.length <= 10) return new Date(num * 1000).toISOString()
    // ms
    return new Date(num).toISOString()
  }
  const d = new Date(s)
  if (!isNaN(d.getTime())) return d.toISOString()
  return undefined
}

/**
 * Genera la firma SHA1 para la subida a Cloudinary.
 * Recibe un objeto con parámetros que deben incluirse EXACTAMENTE
 * en la firma en el mismo formato que se añadirán al form-data.
 */
export function generateSignature(
  params: Record<string, string>,
  apiSecret: string
): string {
  const sorted = Object.keys(params)
    .sort()
    .map((k) => `${k}=${params[k]}`)
    .join('&')
  return CryptoJS.SHA1(sorted + apiSecret).toString(CryptoJS.enc.Hex)
}

/**
 * Opciones para la subida firmada.
 * - expedienteCodigo preferido (p. ej. "ABC-123")
 * - expedienteId fallback (p. ej. uuid)
 * - fecha puede ser timestamp / string / ISO
 * - localizacion es la cadena que quieres guardar en metadata
 */
export interface UploadToCloudinaryOptions {
  expedienteCodigo?: string
  expedienteId?: string
  fecha?: string | number | null
  localizacion?: string
}

/**
 * Subida firmada a Cloudinary.
 * Devuelve el objeto completo que devuelve Cloudinary (json).
 *
 * IMPORTANTE:
 * - firma los mismos parámetros que se ponen en formData (folder y context si existen)
 * - normaliza expediente: usa expedienteCodigo si existe y no es 'NA', si no expedienteId
 * - añade siempre la fecha (si no se pasa, usa ahora)
 */
export async function uploadToCloudinary(
  file: Blob | File,
  fileName: string,
  config: {
    cloudName: string
    apiKey: string
    apiSecret: string
  },
  options?: UploadToCloudinaryOptions
): Promise<any> {
  const formData = new FormData()
  const timestamp = Math.floor(Date.now() / 1000).toString()

  // Preferimos expedienteCodigo, si no existe usamos expedienteId.
  const rawKey = options?.expedienteCodigo ?? options?.expedienteId
  const folderKey = rawKey && rawKey !== 'NA' ? rawKey : undefined
  const folder = folderKey ? `expedientes/${folderKey}` : undefined

  // Fecha: normalizamos (si no viene, usamos ahora)
  const fechaISO = toISOFecha(options?.fecha) ?? new Date().toISOString()

  // Localizacion: respetamos si se pasa
  const localizacion = options?.localizacion

  // Montamos context (siempre incluimos fecha)
  const contextParts: string[] = []
  if (fechaISO) contextParts.push(`fecha=${fechaISO}`)
  if (localizacion) contextParts.push(`localizacion=${localizacion}`)
  const contextString = contextParts.length > 0 ? contextParts.join('|') : undefined

  // PARAMS A FIRMAR: deben coincidir exactamente con los campos que añadiremos al form
  // Se incluye timestamp y public_id siempre; folder/context sólo si existen.
  const paramsToSign: Record<string, string> = {
    timestamp,
    public_id: fileName,
  }
  if (folder) paramsToSign.folder = folder
  if (contextString) paramsToSign.context = contextString

  // Generamos la firma
  const signature = generateSignature(paramsToSign, config.apiSecret)

  // Añadimos al formData (los mismos campos usados en paramsToSign deben aparecer)
  formData.append('file', file)
  formData.append('public_id', fileName)
  formData.append('timestamp', timestamp)
  formData.append('api_key', config.apiKey)
  formData.append('signature', signature)

  if (folder) formData.append('folder', folder)
  if (contextString) formData.append('context', contextString)

  const url = `https://api.cloudinary.com/v1_1/${config.cloudName}/upload`

  const res = await fetch(url, {
    method: 'POST',
    body: formData,
  })

  const data = await res.json()
  // Log opcional para depuración (puedes quitarlo en producción)
  // console.log('Cloudinary upload response:', data)

  if (!res.ok) {
    // Cloudinary devuelve .error con message normalmente
    throw new Error(data?.error?.message || 'Cloudinary upload error')
  }

  // Devolvemos el objeto completo (contiene secure_url, public_id, created_at, etc.)
  return data
}

