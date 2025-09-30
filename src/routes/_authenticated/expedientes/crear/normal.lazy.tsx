import { createLazyFileRoute } from '@tanstack/react-router'
import CrearAscensorVelNormal from '@/features/expedientes/crear/ascensor-vel-normal'

export const Route = createLazyFileRoute(
  '/_authenticated/expedientes/crear/normal'
)({
  component: CrearAscensorVelNormal,
})
