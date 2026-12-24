import { useState } from 'react';
import { ArrowUpRight, CheckCircle2, Github, Linkedin, Mail, Send, ShieldAlert } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useSite } from '../../context/SiteContext.jsx';
import { enviarMensaje } from '../../lib/api.js';
import { Button } from '../../components/ui/Button.jsx';
import { Card } from '../../components/ui/Card.jsx';
import { SectionHeading } from '../../components/ui/SectionHeading.jsx';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function ContactPage() {
  const { t } = useTranslation();
  const { perfil } = useSite();
  const [form, setForm] = useState({
    nombre: '',
    email: '',
    mensaje: '',
    website: '',
  });
  const [sending, setSending] = useState(false);
  const [errorMsg, setErrorMsg] = useState(null);
  const [fieldError, setFieldError] = useState(null);
  const [sent, setSent] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errorMsg) setErrorMsg(null);
    if (fieldError) setFieldError(null);
    if (sent) setSent(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg(null);
    setFieldError(null);
    setSent(false);

    const nombre = form.nombre.trim();
    const email = form.email.trim();
    const mensaje = form.mensaje.trim();

    if (nombre.length < 2 || nombre.length > 100) {
      setFieldError('nombre');
      setErrorMsg(t('contact.validation.nameLength'));
      return;
    }
    if (!EMAIL_REGEX.test(email)) {
      setFieldError('email');
      setErrorMsg(t('contact.validation.emailInvalid'));
      return;
    }
    if (mensaje.length < 10 || mensaje.length > 2000) {
      setFieldError('mensaje');
      setErrorMsg(t('contact.validation.messageLength'));
      return;
    }
    if (/[<>]/.test(nombre) || /[<>]/.test(mensaje)) {
      setFieldError(/[<>]/.test(nombre) ? 'nombre' : 'mensaje');
      setErrorMsg(t('contact.validation.noHtml'));
      return;
    }

    setSending(true);
    try {
      await enviarMensaje({
        nombre,
        email,
        mensaje,
        ...(form.website ? { website: form.website } : {}),
      });
      setSent(true);
      setForm({ nombre: '', email: '', mensaje: '', website: '' });
    } catch (err) {
      if (err.status === 429) {
        setErrorMsg(t('contact.validation.rateLimit'));
      } else if (err.details?.length) {
        setErrorMsg(err.details.map((d) => d.message).join(' '));
      } else {
        setErrorMsg(err.message || t('contact.validation.genericError'));
      }
    } finally {
      setSending(false);
    }
  };

  const inputBaseClass =
    'w-full rounded-[4px] border border-[var(--border)] bg-[var(--surface-elevated)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] placeholder-[var(--text-muted)] transition-colors focus-visible:border-[var(--accent)] focus-visible:ring-2 focus-visible:ring-[var(--accent)]/30 focus-visible:outline-none';

  return (
    <div>
      <SectionHeading
        as="h1"
        eyebrow={t('contact.eyebrow')}
        title={t('contact.title')}
        subtitle={t('contact.subtitle')}
      />

      <div className="grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <Card padding="lg">
            <form onSubmit={handleSubmit} noValidate className="space-y-5">
              {/* Honeypot oculto contra bots */}
              <div className="sr-only" aria-hidden="true">
                <label htmlFor="website">Website</label>
                <input
                  id="website"
                  name="website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={form.website}
                  onChange={handleChange}
                />
              </div>

              <div>
                <label
                  htmlFor="nombre"
                  className="mb-2 block text-sm font-medium text-[var(--text-primary)]"
                >
                  {t('contact.nameLabel')}{' '}
                  <span className="text-[var(--gold-text)]" aria-hidden="true">
                    *
                  </span>
                </label>
                <input
                  id="nombre"
                  name="nombre"
                  type="text"
                  required
                  maxLength={100}
                  value={form.nombre}
                  onChange={handleChange}
                  placeholder={t('contact.namePlaceholder')}
                  aria-invalid={fieldError === 'nombre' || undefined}
                  aria-describedby={fieldError === 'nombre' && errorMsg ? 'contact-form-error' : undefined}
                  className={inputBaseClass}
                />
              </div>

              <div>
                <label
                  htmlFor="email"
                  className="mb-2 block text-sm font-medium text-[var(--text-primary)]"
                >
                  {t('contact.emailLabel')}{' '}
                  <span className="text-[var(--gold-text)]" aria-hidden="true">
                    *
                  </span>
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  required
                  maxLength={254}
                  value={form.email}
                  onChange={handleChange}
                  placeholder={t('contact.emailPlaceholder')}
                  aria-invalid={fieldError === 'email' || undefined}
                  aria-describedby={fieldError === 'email' && errorMsg ? 'contact-form-error' : undefined}
                  className={inputBaseClass}
                />
              </div>

              <div>
                <div className="mb-2 flex items-center justify-between">
                  <label
                    htmlFor="mensaje"
                    className="text-sm font-medium text-[var(--text-primary)]"
                  >
                    {t('contact.messageLabel')}{' '}
                    <span className="text-[var(--gold-text)]" aria-hidden="true">
                      *
                    </span>
                  </label>
                  <span className="font-mono text-xs text-[var(--text-muted)] tabular-nums">
                    {form.mensaje.length} / 2000
                  </span>
                </div>
                <textarea
                  id="mensaje"
                  name="mensaje"
                  rows={6}
                  required
                  maxLength={2000}
                  value={form.mensaje}
                  onChange={handleChange}
                  placeholder={t('contact.messagePlaceholder')}
                  aria-invalid={fieldError === 'mensaje' || undefined}
                  aria-describedby={fieldError === 'mensaje' && errorMsg ? 'contact-form-error' : undefined}
                  className={`${inputBaseClass} resize-y py-3`}
                />
              </div>

              {errorMsg && (
                <div
                  id="contact-form-error"
                  className="flex items-start gap-2.5 rounded-md border border-[var(--danger-border)] bg-[var(--danger-soft)] px-4 py-3 text-sm text-[var(--text-primary)]"
                  role="alert"
                >
                  <ShieldAlert
                    className="mt-0.5 h-4 w-4 shrink-0 text-[var(--danger)]"
                    aria-hidden="true"
                  />
                  <span>{errorMsg}</span>
                </div>
              )}

              {sent && (
                <div
                  className="flex items-start gap-2.5 rounded-md border border-[var(--success-border)] bg-[var(--success-soft)] px-4 py-3 text-sm text-[var(--text-primary)]"
                  role="status"
                >
                  <CheckCircle2
                    className="mt-0.5 h-4 w-4 shrink-0 text-[var(--success)]"
                    aria-hidden="true"
                  />
                  <span>{t('contact.success')}</span>
                </div>
              )}

              <Button type="submit" variant="primary" size="lg" disabled={sending}>
                <Send className="h-4 w-4" aria-hidden="true" />
                <span>{sending ? t('contact.sending') : t('contact.submit')}</span>
              </Button>
            </form>
          </Card>
        </div>

        <aside className="lg:col-span-4">
          <Card padding="md" className="space-y-4 lg:sticky lg:top-24">
            <div>
              <h2 className="font-mono text-xs tracking-[0.08em] text-[var(--text-muted)] uppercase">
                {t('contact.channelsTitle')}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                {t('contact.channelsSubtitle')}
              </p>
            </div>

            <div className="space-y-2.5 text-sm">
              {perfil?.email && (
                <a
                  href={`mailto:${perfil.email}`}
                  className="flex items-center gap-3 rounded-[4px] border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-[var(--text-secondary)] transition-colors hover:border-[var(--text-primary)] hover:text-[var(--text-primary)]"
                >
                  <Mail className="h-4 w-4 shrink-0 text-[var(--accent-text)]" aria-hidden="true" />
                  <span className="truncate">{perfil.email}</span>
                </a>
              )}
              {perfil?.github_url && (
                <a
                  href={perfil.github_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between gap-3 rounded-[4px] border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-[var(--text-secondary)] transition-colors hover:border-[var(--text-primary)] hover:text-[var(--text-primary)]"
                >
                  <span className="inline-flex items-center gap-3">
                    <Github className="h-4 w-4 shrink-0 text-[var(--accent-text)]" aria-hidden="true" />
                    <span>GitHub</span>
                  </span>
                  <ArrowUpRight className="h-3.5 w-3.5 text-[var(--text-muted)]" aria-hidden="true" />
                </a>
              )}
              {perfil?.linkedin_url && (
                <a
                  href={perfil.linkedin_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between gap-3 rounded-[4px] border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-[var(--text-secondary)] transition-colors hover:border-[var(--text-primary)] hover:text-[var(--text-primary)]"
                >
                  <span className="inline-flex items-center gap-3">
                    <Linkedin className="h-4 w-4 shrink-0 text-[var(--accent-text)]" aria-hidden="true" />
                    <span>LinkedIn</span>
                  </span>
                  <ArrowUpRight className="h-3.5 w-3.5 text-[var(--text-muted)]" aria-hidden="true" />
                </a>
              )}
            </div>
          </Card>
        </aside>
      </div>
    </div>
  );
}
