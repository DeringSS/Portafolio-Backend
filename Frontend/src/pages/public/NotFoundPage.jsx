import { ArrowLeft } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { getRoutePath, useCurrentLang } from '../../lib/routes.js';
import { ButtonLink } from '../../components/ui/Button.jsx';
import { Card } from '../../components/ui/Card.jsx';
import { Logo } from '../../components/Logo.jsx';

export default function NotFoundPage() {
  const { t } = useTranslation();
  const lang = useCurrentLang();

  return (
    <div className="flex min-h-[55vh] items-center justify-center">
      <Card padding="lg" className="w-full max-w-lg text-center">
        <Logo
          variant="mark"
          size={44}
          className="mx-auto mb-4 text-[var(--text-primary)]"
          title=""
        />
        <span className="font-mono text-xs font-medium tracking-[0.12em] text-[var(--accent-text)] uppercase">
          {t('notFound.code')}
        </span>
        <h1 className="font-display mt-3 text-3xl font-semibold tracking-[-0.03em] text-[var(--text-primary)] sm:text-4xl">
          {t('notFound.title')}
        </h1>
        <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-[var(--text-secondary)]">
          {t('notFound.description')}
        </p>
        <div className="mt-8">
          <ButtonLink to={getRoutePath(lang, 'home')} variant="secondary" size="md">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>{t('notFound.backHome')}</span>
          </ButtonLink>
        </div>
      </Card>
    </div>
  );
}
