import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, Lock, Moon, ShieldAlert, Sun } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { useTheme } from '../../context/ThemeContext.jsx';
import { Logo } from '../../components/Logo.jsx';
import { adminPrimaryBtnClass, inputClass } from '../../components/admin/AdminUi.jsx';

export default function AdminLoginPage() {
  const { isAuthenticated, login } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from || '/admin';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  if (isAuthenticated) {
    return <Navigate to={redirectTo} replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      await login(email.trim(), password);
      navigate(redirectTo, { replace: true });
    } catch (err) {
      if (err.status === 429) {
        setError('Demasiados intentos fallidos. Espera 15 minutos antes de volver a intentar.');
      } else {
        setError(err.message || 'Credenciales inválidas');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative isolate flex min-h-screen items-center justify-center bg-[var(--bg)] px-4 py-12 text-[var(--text-primary)]">
      <div className="page-atmosphere pointer-events-none fixed inset-0 z-0" aria-hidden="true" />
      <div className="relative z-10 w-full max-w-md space-y-6">
        <div className="flex items-center justify-between">
          <Link
            to="/"
            className="inline-flex items-center gap-2 font-mono text-xs text-[var(--text-secondary)] transition-colors hover:text-[var(--gold-text)]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Volver al portafolio</span>
          </Link>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={isDark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
            aria-pressed={isDark}
            className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)] transition-colors hover:border-[var(--gold-border)] hover:text-[var(--gold-text)]"
          >
            {isDark ? (
              <Sun className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Moon className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>

        <div className="card-elevated card-evidence-glow overflow-hidden rounded-lg border border-[var(--gold-border)]">
          <div
            className="h-[3px] w-full bg-gradient-to-r from-[var(--gold-bright)] via-[var(--gold)] to-[var(--accent)]"
            aria-hidden="true"
          />
          <div className="p-7 sm:p-8">
            <div className="mb-6 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-md border border-[var(--gold-border)] bg-[var(--gold-soft)]">
                <Logo variant="mark" size={24} title="" />
              </div>
              <div>
                <h1 className="text-xl font-semibold tracking-[-0.025em] text-[var(--text-primary)]">
                  Acceso administrativo
                </h1>
                <p className="inline-flex items-center gap-1.5 font-mono text-xs text-[var(--text-muted)]">
                  <Lock className="h-3 w-3 text-[var(--gold-text)]" aria-hidden="true" />
                  <span>Panel de gestión del portafolio</span>
                </p>
              </div>
            </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="login-email"
                className="mb-1.5 block text-xs font-medium text-[var(--text-primary)]"
              >
                Correo electrónico
              </label>
              <input
                id="login-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@ejemplo.com"
                className={inputClass}
              />
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="mb-1.5 block text-xs font-medium text-[var(--text-primary)]"
              >
                Contraseña
              </label>
              <input
                id="login-password"
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className={inputClass}
              />
            </div>

            {error && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-md border border-[var(--danger-border)] bg-[var(--danger-soft)] px-3.5 py-2.5 text-xs text-[var(--text-primary)]"
              >
                <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[var(--danger)]" aria-hidden="true" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className={`${adminPrimaryBtnClass} h-10 w-full`}
            >
              {submitting ? 'Ingresando...' : 'Iniciar sesión'}
            </button>
          </form>
          </div>
        </div>
      </div>
    </div>
  );
}
