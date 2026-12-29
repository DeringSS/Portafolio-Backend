import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, Lock, Moon, Sun } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../context/AuthContext.jsx';
import { useTheme } from '../../context/ThemeContext.jsx';
import { saveLanguage } from '../../i18n/index.js';
import { Logo } from '../../components/Logo.jsx';
import { Alert } from '../../components/ui/Alert.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { Card } from '../../components/ui/Card.jsx';
import { FormField, Input } from '../../components/ui/FormControls.jsx';
import { RetroWindowBar } from '../../components/ui/RetroPrimitives.jsx';

export default function AdminLoginPage() {
  const { t, i18n } = useTranslation();
  const { isAuthenticated, login } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from || '/admin';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const currentLang = i18n.language?.slice(0, 2).toLowerCase() === 'en' ? 'en' : 'es';

  if (isAuthenticated) {
    return <Navigate to={redirectTo} replace />;
  }

  const handleLanguageChange = (nextLang) => {
    if (nextLang === currentLang) return;
    saveLanguage(nextLang);
    i18n.changeLanguage(nextLang);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      await login(email.trim(), password);
      navigate(redirectTo, { replace: true });
    } catch (err) {
      if (err.status === 429) {
        setError(t('admin.login.rateLimit'));
      } else {
        setError(err.message || t('admin.login.invalid'));
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="retro-canvas flex min-h-screen items-center justify-center bg-[var(--bg)] px-4 py-12 text-[var(--text-primary)]">
      <div className="w-full max-w-md space-y-5">
        <div className="flex items-center justify-between gap-3">
          <Link
            to="/"
            className="inline-flex min-h-9 items-center gap-2 text-sm font-medium text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>{t('admin.login.backToPortfolio')}</span>
          </Link>

          <div className="flex items-center gap-1.5">
            <div
              className="inline-flex h-9 items-center rounded-[2px] border-2 border-[var(--border-strong)] bg-[var(--surface)] p-0.5 text-xs shadow-[2px_2px_0_var(--retro-shadow-color)]"
              role="group"
              aria-label={t('a11y.switchLanguage')}
            >
              {['es', 'en'].map((code) => {
                const active = currentLang === code;
                return (
                  <button
                    key={code}
                    type="button"
                    onClick={() => handleLanguageChange(code)}
                    aria-pressed={active}
                    className={`inline-flex min-h-7 min-w-7 items-center justify-center rounded-[2px] px-2 py-0.5 font-medium uppercase transition-colors ${
                      active
                        ? 'bg-[var(--text-primary)] text-[var(--bg)]'
                        : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {code}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={isDark ? t('a11y.toggleThemeToLight') : t('a11y.toggleThemeToDark')}
              aria-pressed={isDark}
              className="inline-flex h-9 w-9 items-center justify-center rounded-[2px] border-2 border-[var(--border-strong)] bg-[var(--surface)] text-[var(--text-secondary)] shadow-[2px_2px_0_var(--retro-shadow-color)] transition-colors hover:border-[var(--retro-border-ink)] hover:text-[var(--text-primary)]"
            >
              {isDark ? (
                <Sun className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Moon className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        <Card padding="none" className="overflow-hidden border-[var(--retro-border-ink)] shadow-[5px_5px_0_var(--retro-shadow-color)]">
          <RetroWindowBar code={t('retro.adminGate')} />
          <div className="p-6 sm:p-8">
            <div className="mb-6 flex items-center gap-3 border-b-2 border-[var(--border)] pb-5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[2px] border-2 border-[var(--border-strong)] bg-[var(--surface-subtle)] text-[var(--text-primary)] shadow-[2px_2px_0_var(--retro-shadow-color)]">
                <Logo variant="mark" size={24} title="" />
              </div>
              <div>
                <h1 className="ts-heading-admin text-xl text-[var(--text-primary)]">
                  {t('admin.login.title')}
                </h1>
                <p className="mt-0.5 inline-flex items-center gap-1.5 font-mono text-xs text-[var(--text-muted)]">
                  <Lock className="h-3 w-3" aria-hidden="true" />
                  <span>{t('admin.login.subtitle')}</span>
                </p>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <FormField htmlFor="login-email" label={t('admin.login.emailLabel')} required>
                <Input
                  id="login-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={t('admin.login.emailPlaceholder')}
                />
              </FormField>

              <FormField htmlFor="login-password" label={t('admin.login.passwordLabel')} required>
                <Input
                  id="login-password"
                  type="password"
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                />
              </FormField>

              {error && <Alert variant="error" message={error} />}

              <Button type="submit" variant="primary" size="lg" disabled={submitting} className="w-full">
                {submitting ? t('admin.login.submitting') : t('admin.login.submit')}
              </Button>
            </form>
          </div>
        </Card>
      </div>
    </div>
  );
}
