import { format } from '@formkit/tempo'

export const formatDateTime = (timestamp: number | string) => {
  const time = new Date(timestamp)
  const formatTime = 'YYYY-MM-DDTHH:mm'
  return format(time, formatTime)
}

export const formatDate = (timestamp: number | string) => {
  const time = new Date(timestamp)
  const formatTime = 'YYYY-MM-DD'
  return format(time, formatTime)
}
