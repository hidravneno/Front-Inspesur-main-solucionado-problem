export function getLatitudxLongitud(): Promise<string | null> {
  return new Promise((resolve) => {
    if (!navigator.geolocation) {
      resolve('ubicacion no encontrada')
      return
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude
        const lng = pos.coords.longitude
        resolve(`${lat}x${lng}`)
      },
      () => resolve('ubicacion no encontrada')
    )
  })
}
