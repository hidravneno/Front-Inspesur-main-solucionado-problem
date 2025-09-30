const API_ENDPOINT =
  import.meta.env.MODE === 'development'
    ? import.meta.env.VITE_PUBLIC_DEV_API_ENDPOINT
    : import.meta.env.VITE_PUBLIC_API_ENDPOINT

export async function login(data: { email: string; password: string }) {
  const url = `${API_ENDPOINT}/login`
  const res = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  })

  if (!res.ok) {
    return { success: false }
  }

  const { token } = await res.json()

  if (!token) return { success: false, message: 'No token received' }

  return { success: true, token }
}
