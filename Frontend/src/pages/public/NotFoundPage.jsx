import { ArrowLeft } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { getRoutePath, useCurrentLang } from '../../lib/routes.js';
import { ButtonLink } from '../../components/ui/Button.jsx';
import { RetroWindowBar } from '../../components/ui/RetroPrimitives.jsx';
import { Logo } from '../../components/Logo.jsx';

export default function NotFoundPage() {
  const { t } = useTranslation();
  const lang = useCurrentLang();

  return (
    <div className="flex min-h-[55vh] items-center justify-center py-12">
      <div className="w-full max-w-xl overflow-hidden rounded-[2px] border-2 border-[var(--retro-border-ink)] bg-[var(--surface)] shadow-[6px_6px_0_var(--retro-shadow-color)]">
        <RetroWindowBar code={t('retro.notFoundBar')} />
        <div className="space-y-5 p-8 sm:p-10">
          <div className="flex items-center gap-3">
            <Logo variant="mark" size={32} className="text-[var(--text-primary)]" title="" />
            <span className="font-mono text-sm font-semibold text-[var(--accent-text)]">
              {t('notFound.code')}
              <span className="retro-cursor-blink ml-1" aria-hidden="true">
                _
              </span>
            </span>
          </div>

          <h1 className="ts-title text-4xl text-[var(--text-primary)] sm:text-5xl">
            {t('notFound.title')}
          </h1>

          <p className="max-w-[50ch] text-base leading-[1.65] text-[var(--text-secondary)]">
            {t('notFound.description')}
          </p>

          <div className="pt-2">
            <ButtonLink to={getRoutePath(lang, 'home')} variant="specimen" size="md">
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>{t('notFound.backHome')}</span>
            </ButtonLink>
          </div>
        </div>
      </div>
    </div>
  );
}
