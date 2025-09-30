import { createLazyFileRoute } from '@tanstack/react-router'
import SolicitudForm from '@/features/landing/formulario-solicitar-inspeccion'

export const Route = createLazyFileRoute('/landing/solicitud')({
  component: SolicitudForm,
})
