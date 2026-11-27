import { useTranslation } from 'react-i18next'
import { Compass } from 'lucide-react'
import { ButtonLink } from '../components/ui'
import { StatusPage } from '../components/StatusPage'

export function NotFoundPage() {
  const { t } = useTranslation()

  return (
    <StatusPage
      code="404"
      icon={<Compass />}
      title={t('errorPages.notFoundTitle')}
      description={t('errorPages.notFoundText')}
      action={
        <ButtonLink to="/" size="lg" className="rounded-pill">
          {t('errorPages.backHome')}
        </ButtonLink>
      }
    />
  )
}
