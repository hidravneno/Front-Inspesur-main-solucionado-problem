import {
  IconChecklist,
  IconLayoutDashboard,
  IconMessages,
  IconUsers,
} from '@tabler/icons-react'
import { getAllSolicitudesInspeccion } from '@/data/info'
import { FilePlus, Inbox } from 'lucide-react'
import { useAuthStore } from '@/stores/authStore'
import { useFetch } from '@/hooks/useFetch'
import { ElevatorIcon } from '@/components/layout/icons/elevator.tsx'
import { type SidebarData } from '../types'

const auth = useAuthStore.getState().auth

const useBadgeCount = () => {
  const { data, error, loading } = useFetch(
    getAllSolicitudesInspeccion,
    undefined,
    'solicitudes'
  )
  if (loading) return 0
  if (error) return 0
  if (!data) return 0

  // Aseguramos que 'pendientes' es un número válido
  const pendientes = typeof data.pendientes === 'number' ? data.pendientes : 0

  return pendientes
}

export const useSidebarData = (): SidebarData => {
  const badgeCount = useBadgeCount()

  return {
    user: {
      // Coger los datos del login
      name: auth.user?.name || 'Guest',
      email: auth.user?.email || 'guest@example.com',
      avatar: '/avatars/shadcn.jpg',
    },
    teams: [
      {
        name: 'InspeSur',
        logo: ElevatorIcon,
        plan: 'alpr@inspeccionesdelsur.es',
      },
    ],
    navGroups: [
      {
        title: 'General',
        items: [
          {
            title: 'Dashboard',
            url: '/',
            icon: IconLayoutDashboard,
          },
          {
            title: 'Expedientes',
            url: '/expedientes',
            icon: Inbox,
          },
          {
            title: 'Nuevo Expedientes',
            url: '/expedientes/crear',
            icon: FilePlus,
          },
          {
            title: 'Clientes',
            url: '/clientes',
            icon: IconUsers,
          },
          {
            title: 'Chats',
            url: '/chats',
            // Solo llamamos toString si badgeCount es un número válido
            badge: (typeof badgeCount === 'number' ? badgeCount : 0).toString(),
            icon: IconMessages,
          },
          {
            title: 'Tareas',
            url: '/tareas',
            icon: IconChecklist,
          },
        ],
      },
    ],
  }
}
// user: {
//   // Coger los datos del login
//   name: auth.user?.name || 'Guest',
//   email: auth.user?.email || 'guest@example.com',
//   avatar: '/avatars/shadcn.jpg',
// },
// teams: [
//   {
//     name: 'InspeSur',
//     logo: ElevatorIcon,
//     plan: 'alpr@inspeccionesdelsur.es',
//   },
// ],
// navGroups: [
//   {
//     title: 'General',
//     items: [
//       {
//         title: 'Dashboard',
//         url: '/',
//         icon: IconLayoutDashboard,
//       },
//       {
//         title: 'Expedientes',
//         url: '/expedientes',
//         icon: Inbox,
//       },
//       {
//         title: 'Clientes',
//         url: '/clientes',
//         icon: IconUsers,
//       },
//       {
//         title: 'Chats',
//         url: '/chats',
//         badge: '3',
//         icon: IconMessages,
//       },
//       {
//         title: 'Tareas',
//         url: '/tareas',
//         icon: IconChecklist,
//       },
//     ],
//   },
// {
//   title: 'Pages',
//   items: [
//     {
//       title: 'Auth',
//       icon: IconLockAccess,
//       items: [
//         {
//           title: 'Sign In',
//           url: '/sign-in',
//         },
//         {
//           title: 'Sign In (2 Col)',
//           url: '/sign-in-2',
//         },
//         {
//           title: 'Sign Up',
//           url: '/sign-up',
//         },
//         {
//           title: 'Forgot Password',
//           url: '/forgot-password',
//         },
//         {
//           title: 'OTP',
//           url: '/otp',
//         },
//       ],
//     },
//     {
//       title: 'Errors',
//       icon: IconBug,
//       items: [
//         {
//           title: 'Unauthorized',
//           url: '/401',
//           icon: IconLock,
//         },
//         {
//           title: 'Forbidden',
//           url: '/403',
//           icon: IconUserOff,
//         },
//         {
//           title: 'Not Found',
//           url: '/404',
//           icon: IconError404,
//         },
//         {
//           title: 'Internal Server Error',
//           url: '/500',
//           icon: IconServerOff,
//         },
//         {
//           title: 'Maintenance Error',
//           url: '/503',
//           icon: IconBarrierBlock,
//         },
//       ],
//     },
//   ],
// },
// {
//   title: 'Other',
//   items: [
//     {
//       title: 'Settings',
//       icon: IconSettings,
//       items: [
//         {
//           title: 'Profile',
//           url: '/settings',
//           icon: IconUserCog,
//         },
//         {
//           title: 'Account',
//           url: '/settings/account',
//           icon: IconTool,
//         },
//         {
//           title: 'Appearance',
//           url: '/settings/appearance',
//           icon: IconPalette,
//         },
//         {
//           title: 'Notifications',
//           url: '/settings/notifications',
//           icon: IconNotification,
//         },
//         {
//           title: 'Display',
//           url: '/settings/display',
//           icon: IconBrowserCheck,
//         },
//       ],
//     },
//     {
//       title: 'Help Center',
//       url: '/help-center',
//       icon: IconHelp,
//     },
//   ],
// },
//   ],
// }
