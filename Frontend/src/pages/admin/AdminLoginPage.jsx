import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, Lock, ShieldAlert } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { inputClass } from '../../components/admin/AdminUi.jsx';

export default function AdminLoginPage() {
  const { isAuthenticated, login } = useAuth();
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
    <div className="flex min-h-screen items-center justify-center bg-[#131313] px-4 py-12">
      <div className="w-full max-w-md space-y-6">
        <div>
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-xs text-[#B5AFA4] transition hover:text-[#E6B766]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Volver al portafolio</span>
          </Link>
        </div>

        <div className="rounded-2xl border border-[#242424] bg-[#181818] p-7 shadow-xl sm:p-8">
          <div className="mb-6 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#E6B766]/60 bg-[#1B1712] text-[#E6B766]">
              <Lock className="h-4 w-4" />
            </div>
            <div>
              <h1 className="font-[family-name:var(--font-display)] text-2xl font-semibold text-[#F3F0EA]">
                Acceso administrativo
              </h1>
              <p className="text-xs text-[#B5AFA4]">Panel de gestión del portafolio</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="login-email" className="mb-1.5 block text-xs font-medium text-[#E6B766]">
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
              <label htmlFor="login-password" className="mb-1.5 block text-xs font-medium text-[#E6B766]">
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
                className="flex items-start gap-2 rounded-lg border border-[#D33636]/50 bg-[#1F1414] px-3.5 py-2.5 text-xs text-[#F3F0EA]"
              >
                <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#D33636]" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-lg bg-[#D33636] px-4 py-2.5 text-sm font-medium text-[#F3F0EA] transition hover:bg-[#b82b2b] disabled:opacity-60"
            >
              {submitting ? 'Ingresando...' : 'Iniciar sesión'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
