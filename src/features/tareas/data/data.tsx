import {
  IconArrowDown,
  IconArrowRight,
  IconArrowUp,
  IconCircle,
  IconCircleCheck,
  IconCircleX,
  IconExclamationCircle,
  IconStopwatch,
} from '@tabler/icons-react'

export const labels = [
  {
    value: 'bug',
    label: 'Error',
  },
  {
    value: 'feature',
    label: 'Funcionalidad',
  },
  {
    value: 'documentation',
    label: 'Documentación',
  },
]

export const statuses = [
  {
    value: 'backlog',
    label: 'Pendientes',
    icon: IconExclamationCircle,
  },
  {
    value: 'todo',
    label: 'Por hacer',
    icon: IconCircle,
  },
  {
    value: 'in progress',
    label: 'En progreso',
    icon: IconStopwatch,
  },
  {
    value: 'done',
    label: 'Completado',
    icon: IconCircleCheck,
  },
  {
    value: 'canceled',
    label: 'Cancelado',
    icon: IconCircleX,
  },
]

export const priorities = [
  {
    value: 'low',
    label: 'Baja',
    icon: IconArrowDown,
  },
  {
    value: 'medium',
    label: 'Media',
    icon: IconArrowRight,
  },
  {
    value: 'high',
    label: 'Alta',
    icon: IconArrowUp,
  },
]
