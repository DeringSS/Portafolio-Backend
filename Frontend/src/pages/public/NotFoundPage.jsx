import { ArrowLeft } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { getRoutePath, useCurrentLang } from '../../lib/routes.js';
import { ButtonLink } from '../../components/ui/Button.jsx';
import { Logo } from '../../components/Logo.jsx';

export default function NotFoundPage() {
  const { t } = useTranslation();
  const lang = useCurrentLang();

  return (
    <div className="flex min-h-[55vh] flex-col items-start justify-center border-y border-[var(--border)] py-16">
      <div className="max-w-xl space-y-5">
        <div className="flex items-center gap-3">
          <Logo variant="mark" size={32} className="text-[var(--text-primary)]" title="" />
          <span className="font-mono text-xs font-medium tracking-[0.08em] text-[var(--accent-text)] uppercase">
            {t('notFound.code')}
          </span>
        </div>

        <h1 className="font-display text-4xl leading-[1.05] font-semibold tracking-[-0.03em] text-[var(--text-primary)] sm:text-5xl">
          {t('notFound.title')}
        </h1>

        <p className="max-w-[50ch] text-base leading-[1.65] text-[var(--text-secondary)]">
          {t('notFound.description')}
        </p>

        <div className="pt-2">
          <ButtonLink to={getRoutePath(lang, 'home')} variant="primary" size="md">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>{t('notFound.backHome')}</span>
          </ButtonLink>
        </div>
      </div>
    </div>
  );
}
