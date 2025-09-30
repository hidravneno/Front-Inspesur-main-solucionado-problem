interface CloudinaryUploadOptions {
  expedienteId?: string
  expedienteCodigo?: string
  fecha?: string | number | null
  localizacion?: string
}

function toISOFecha(fecha?: string | number | null): string | undefined {
  if (fecha === undefined || fecha === null) return undefined
  const s = String(fecha).trim()
  if (/^\d+$/.test(s)) {
    const num = Number(s)
    if (s.length <= 10) return new Date(num * 1000).toISOString()
    return new Date(num).toISOString()
  }
  const d = new Date(s)
  if (!isNaN(d.getTime())) return d.toISOString()
  return undefined
}

export async function uploadToCloudinary(
  file: File,
  options: CloudinaryUploadOptions
): Promise<any> {
  const { expedienteId, expedienteCodigo, fecha, localizacion } = options
  const url = `https://api.cloudinary.com/v1_1/${import.meta.env.VITE_CLOUDINARY_CLOUD_NAME}/upload`
  const formData = new FormData()

  formData.append("file", file)
  formData.append("upload_preset", import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET)

  const folderKey = expedienteCodigo ?? expedienteId
  if (folderKey) formData.append("folder", `expedientes/${folderKey}`)

  const fechaISO = toISOFecha(fecha) // <-- normalizamos
  const context: string[] = []
  if (fechaISO) context.push(`fecha=${fechaISO}`)
  if (localizacion) context.push(`localizacion=${localizacion}`)
  if (context.length > 0) formData.append("context", context.join("|"))

  const response = await fetch(url, {
    method: "POST",
    body: formData,
  })

  const data = await response.json()
  console.log('Unsigned Cloudinary response:', data)
  if (!response.ok) {
    throw new Error(data.error?.message || "Error subiendo imagen a Cloudinary")
  }

  return data
}

