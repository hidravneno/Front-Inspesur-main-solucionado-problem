import { createLazyFileRoute } from '@tanstack/react-router'
import LandingPage from '@/features/landing'

export const Route = createLazyFileRoute('/landing/')({
  component: LandingPage,
})
