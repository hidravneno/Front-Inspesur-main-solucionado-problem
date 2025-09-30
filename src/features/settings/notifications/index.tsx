import ContentSection from '../components/content-section'
import { NotificationsForm } from './notifications-form'

export default function SettingsNotifications() {
  return (
    <ContentSection
      title='Notificaciones'
      desc='Configure cómo recibe las notificaciones.'
    >
      <NotificationsForm />
    </ContentSection>
  )
}
