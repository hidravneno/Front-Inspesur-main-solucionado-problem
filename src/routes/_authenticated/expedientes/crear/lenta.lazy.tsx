import { createLazyFileRoute } from '@tanstack/react-router'
import CrearAscensorVelLenta from '@/features/expedientes/crear/ascensor-vel-lenta'

export const Route = createLazyFileRoute(
  '/_authenticated/expedientes/crear/lenta'
)({
  component: CrearAscensorVelLenta,
})
