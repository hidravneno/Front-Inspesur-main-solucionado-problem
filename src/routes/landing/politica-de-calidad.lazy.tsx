import { createLazyFileRoute } from '@tanstack/react-router'
import PoliticaDeCalidad from '@/features/landing/politica-de-calidad'

export const Route = createLazyFileRoute('/landing/politica-de-calidad')({
  component: PoliticaDeCalidad,
})
