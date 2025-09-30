import { useState, useEffect, useRef, useCallback } from 'react'

export function useFetch<T, P>(
  fetchFunction: (params: P) => Promise<T>,
  params?: P,
  storageKey: string = 'default',
  forceRefetch: boolean = false
) {
  const [data, setData] = useState<T | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const hasFetched = useRef(false)

  const fetchData = useCallback(async () => {
    setLoading(true)
    setError(null)

    try {
      const result = await fetchFunction(params as P)
      setData(result)
      if (result && typeof result === 'object') {
        const keyToStore =
          storageKey === 'default' && 'id' in result
            ? (result.id as string)
            : storageKey

        sessionStorage.setItem(keyToStore, JSON.stringify(result))
      }
    } catch (e) {
      const error = e as Error
      setError(error.message)
    } finally {
      setLoading(false)
    }
  }, [fetchFunction, params, storageKey])

  useEffect(() => {
    // Si se fuerza el refetch, limpiamos el estado previo
    if (forceRefetch) {
      hasFetched.current = false
      sessionStorage.removeItem(storageKey)
    }

    if (!hasFetched.current) {
      const storedData = sessionStorage.getItem(storageKey)
      if (storedData && !forceRefetch) {
        setData(JSON.parse(storedData))
        setLoading(false)
      } else {
        if (
          (storageKey === 'expediente-lenta' ||
            storageKey === 'expediente-normal') &&
          !forceRefetch
        ) {
          const existingExpediente = sessionStorage.getItem(storageKey)
          if (existingExpediente) {
            setData(JSON.parse(existingExpediente))
            setLoading(false)
          } else {
            fetchData()
          }
        } else {
          fetchData()
        }
      }
      hasFetched.current = true
    }
  }, [fetchData, params, storageKey, forceRefetch])

  return { data, loading, error }
}
