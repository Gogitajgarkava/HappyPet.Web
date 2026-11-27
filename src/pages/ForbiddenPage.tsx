import { useTranslation } from 'react-i18next'
import { Lock } from 'lucide-react'
import { ButtonLink } from '../components/ui'
import { StatusPage } from '../components/StatusPage'

export function ForbiddenPage() {
  const { t } = useTranslation()

  return (
    <StatusPage
      code="403"
      icon={<Lock />}
      tone="accent"
      title={t('errorPages.forbiddenTitle')}
      description={t('errorPages.forbiddenText')}
      action={
        <ButtonLink to="/" size="lg" className="rounded-pill">
          {t('errorPages.backHome')}
        </ButtonLink>
      }
    />
  )
}
