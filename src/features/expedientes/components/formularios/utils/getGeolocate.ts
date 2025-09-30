export type Ubicacion = {
  direccion: string
  poblacion: string
  provincia: string
  codigoPostal: number
}

export const obtenerUbicacionConLaCalle = async (
  direccion?: string,
  tiempoMaximoMs: number = 10000 // Tiempo máximo en milisegundos (por defecto 5 segundos)
): Promise<Ubicacion[] | undefined> => {
  if (!direccion) {
    return
  }

  const apiUrl = `https://apiv1.geoapi.es/qvias?Q=${encodeURIComponent(direccion)}&type=JSON&key=${import.meta.env.VITE_GEOAPI_KEY}`

  const controlador = new AbortController()
  const idTimeout = setTimeout(() => controlador.abort(), tiempoMaximoMs)

  try {
    const response = await fetch(apiUrl, { signal: controlador.signal })
    if (!response.ok) {
      throw new Error('Error al obtener la ubicación')
    }
    const { data } = await response.json()

    const resultados: Array<{
      direccion: string
      poblacion: string
      provincia: string
      codigoPostal: number
    }> = []

    for (const ubi of data) {
      const { CCOM, NENTSI50, CPRO, CPOS } = ubi

      if (CCOM !== '01') continue
      if (CPRO !== '23') continue

      resultados.push({
        direccion: direccion.toUpperCase(),
        poblacion: NENTSI50,
        provincia: 'JAÉN',
        codigoPostal: Number(CPOS),
      })
    }

    return resultados.length > 0 ? resultados : undefined
  } catch (error) {
    if (controlador.signal.aborted) {
      throw new Error('La consulta tardó demasiado y fue cancelada')
    }
    throw error
  } finally {
    clearTimeout(idTimeout)
  }
}
