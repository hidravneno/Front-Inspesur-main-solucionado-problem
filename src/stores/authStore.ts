import Cookies from 'js-cookie'
import { create } from 'zustand'

const ACCESS_TOKEN = import.meta.env.VITE_ACCESS_TOKEN
const USER_DATA = import.meta.env.VITE_USER_DATA

interface AuthUser {
  // accountNo: string
  name: string
  email: string
  // role: string[]
  // exp: number
}

interface AuthState {
  auth: {
    user: AuthUser | null
    setUser: (user: AuthUser | null) => void
    accessToken: string
    setAccessToken: (accessToken: string) => void
    resetAccessToken: () => void
    reset: () => void
  }
}

export const useAuthStore = create<AuthState>()((set) => {
  const parseCookie = (key: string, defaultValue: null) => {
    try {
      const cookie = Cookies.get(key)
      return cookie ? JSON.parse(cookie) : defaultValue
    } catch {
      return defaultValue
    }
  }

  const initToken = parseCookie(ACCESS_TOKEN, null)
  const initUser = parseCookie(USER_DATA, null)

  return {
    auth: {
      user: initUser,
      setUser: (user) =>
        set((state) => {
          Cookies.set(USER_DATA, JSON.stringify(user))
          return { ...state, auth: { ...state.auth, user } }
        }),
      accessToken: initToken,
      setAccessToken: (accessToken) =>
        set((state) => {
          Cookies.set(ACCESS_TOKEN, JSON.stringify(accessToken))
          return { ...state, auth: { ...state.auth, accessToken } }
        }),
      resetAccessToken: () =>
        set((state) => {
          Cookies.remove(ACCESS_TOKEN)
          return { ...state, auth: { ...state.auth, accessToken: '' } }
        }),
      reset: () =>
        set((state) => {
          Cookies.remove(ACCESS_TOKEN)
          return {
            ...state,
            auth: { ...state.auth, user: null, accessToken: '' },
          }
        }),
    },
  }
})

// export const useAuth = () => useAuthStore((state) => state.auth)
