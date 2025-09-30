import { useAuthStore } from '@/stores/authStore'

interface FetchOptions extends RequestInit {
  headers?: Record<string, string>
}

const API_ENDPOINT =
  import.meta.env.MODE === 'development'
    ? import.meta.env.VITE_PUBLIC_DEV_API_ENDPOINT
    : import.meta.env.VITE_PUBLIC_API_ENDPOINT
const API_VERSION = import.meta.env.VITE_PUBLIC_API_VERSION ?? ''

export const apiFetch = async (
  url: string,
  options: FetchOptions = {},
  authorized: boolean = true
) => {
  const token = useAuthStore.getState().auth.accessToken
  const apiUrl = API_ENDPOINT! + (authorized ? API_VERSION : '') + url

  const defaultHeaders = {
    Authorization: `Bearer ${token}`,
    'Content-Type': 'application/json',
  }

  const headers = {
    ...defaultHeaders,
    ...options.headers,
  }

  const response = await fetch(apiUrl, { ...options, headers })

  if (response.statusText === 'Unauthorized') {
    window.location.assign('/landing')
    return
  }

  if (!response.ok) {
    const { error } = await response.json()
    throw new Error(error || `Error en la respuesta: ${response.status}`)
  }

  return response.json()
}

// Integración con TanStack Query
export const fetcher = async ({
  queryKey,
}: {
  queryKey: [string, FetchOptions?]
}) => {
  const [url, options] = queryKey
  return apiFetch(url, options)
}
