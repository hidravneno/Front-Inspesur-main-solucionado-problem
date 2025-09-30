export const formatFullDateTime = (timestamp?: number | null): string => {
  if (!timestamp) return 'No especificada'
  const date = new Date(timestamp)
  return date.toLocaleString('es-ES', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  })
}

export const calcularDuracion = (
  inicio?: number | null,
  fin?: number | null
): string => {
  if (!inicio || !fin) return 'No especificada'
  const diff = fin - inicio
  if (diff <= 0) return 'Fechas inválidas'
  const totalSeconds = Math.floor(diff / 1000)
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = totalSeconds % 60
  return `${minutes.toString().padStart(2, '0')}:${seconds
    .toString()
    .padStart(2, '0')}`
}

