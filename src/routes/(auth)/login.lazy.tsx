import { createLazyFileRoute } from '@tanstack/react-router'
import Login from '@/features/auth/sign-in/login'

export const Route = createLazyFileRoute('/(auth)/login')({
  component: Login,
})
