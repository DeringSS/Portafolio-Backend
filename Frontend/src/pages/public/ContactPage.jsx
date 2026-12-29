import { useState } from 'react';
import { AnimatePresence, m, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, Github, Linkedin, Mail, Send } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useSite } from '../../context/SiteContext.jsx';
import { enviarMensaje } from '../../lib/api.js';
import { Alert } from '../../components/ui/Alert.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { Card } from '../../components/ui/Card.jsx';
import { FormField, Input, Textarea } from '../../components/ui/FormControls.jsx';
import { DURATION, EASE_EDITORIAL } from '../../components/ui/MotionPrimitives.jsx';
import { RetroWindowBar } from '../../components/ui/RetroPrimitives.jsx';
import { SectionHeading } from '../../components/ui/SectionHeading.jsx';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function ContactPage() {
  const { t } = useTranslation();
  const reduced = useReducedMotion();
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
          <Card padding="none" className="overflow-hidden">
            <RetroWindowBar live code={t('retro.contactBar')} />
            <form onSubmit={handleSubmit} noValidate className="space-y-5 p-6 sm:p-8">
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

              <FormField htmlFor="nombre" label={t('contact.nameLabel')} required>
                <Input
                  id="nombre"
                  name="nombre"
                  type="text"
                  required
                  maxLength={100}
                  value={form.nombre}
                  onChange={handleChange}
                  placeholder={t('contact.namePlaceholder')}
                  aria-invalid={fieldError === 'nombre' || undefined}
                  aria-describedby={
                    fieldError === 'nombre' && errorMsg ? 'contact-form-error' : undefined
                  }
                />
              </FormField>

              <FormField htmlFor="email" label={t('contact.emailLabel')} required>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  required
                  maxLength={254}
                  value={form.email}
                  onChange={handleChange}
                  placeholder={t('contact.emailPlaceholder')}
                  aria-invalid={fieldError === 'email' || undefined}
                  aria-describedby={
                    fieldError === 'email' && errorMsg ? 'contact-form-error' : undefined
                  }
                />
              </FormField>

              <FormField
                htmlFor="mensaje"
                label={t('contact.messageLabel')}
                required
                counter={`${form.mensaje.length} / 2000`}
              >
                <Textarea
                  id="mensaje"
                  name="mensaje"
                  rows={6}
                  required
                  maxLength={2000}
                  value={form.mensaje}
                  onChange={handleChange}
                  placeholder={t('contact.messagePlaceholder')}
                  aria-invalid={fieldError === 'mensaje' || undefined}
                  aria-describedby={
                    fieldError === 'mensaje' && errorMsg ? 'contact-form-error' : undefined
                  }
                />
              </FormField>

              <AnimatePresence mode="wait">
                {errorMsg && (
                  <m.div
                    key="contact-error"
                    initial={{ opacity: 0, y: reduced ? 0 : -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: reduced ? 0 : -4 }}
                    transition={{ duration: reduced ? 0.08 : DURATION.fast, ease: EASE_EDITORIAL }}
                  >
                    <Alert id="contact-form-error" variant="error" message={errorMsg} />
                  </m.div>
                )}

                {sent && (
                  <m.div
                    key="contact-sent"
                    initial={{ opacity: 0, y: reduced ? 0 : -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: reduced ? 0 : -4 }}
                    transition={{ duration: reduced ? 0.08 : DURATION.fast, ease: EASE_EDITORIAL }}
                  >
                    <Alert variant="success" message={t('contact.success')} />
                  </m.div>
                )}
              </AnimatePresence>

              <Button type="submit" variant="specimen" size="lg" disabled={sending}>
                <Send className="h-4 w-4" aria-hidden="true" />
                <span>{sending ? t('contact.sending') : t('contact.submit')}</span>
              </Button>
            </form>
          </Card>
        </div>

        <aside className="lg:col-span-4">
          <Card padding="md" className="space-y-4 lg:sticky lg:top-24">
            <div>
              <h2 className="font-sans text-xs font-semibold tracking-normal text-[var(--text-muted)]" style={{ fontStretch: '100%' }}>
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
                  className="flex items-center gap-3 rounded-[2px] border-2 border-[var(--border-strong)] bg-[var(--bg)] px-3.5 py-2.5 text-[var(--text-secondary)] transition-[transform,box-shadow,border-color,color] duration-150 hover:-translate-x-[1px] hover:-translate-y-[1px] hover:border-[var(--retro-border-ink)] hover:text-[var(--text-primary)] hover:shadow-[3px_3px_0_var(--retro-shadow-accent)] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none motion-reduce:transition-none"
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
                  className="flex items-center justify-between gap-3 rounded-[2px] border-2 border-[var(--border-strong)] bg-[var(--bg)] px-3.5 py-2.5 text-[var(--text-secondary)] transition-[transform,box-shadow,border-color,color] duration-150 hover:-translate-x-[1px] hover:-translate-y-[1px] hover:border-[var(--retro-border-ink)] hover:text-[var(--text-primary)] hover:shadow-[3px_3px_0_var(--retro-shadow-accent)] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none motion-reduce:transition-none"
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
                  className="flex items-center justify-between gap-3 rounded-[2px] border-2 border-[var(--border-strong)] bg-[var(--bg)] px-3.5 py-2.5 text-[var(--text-secondary)] transition-[transform,box-shadow,border-color,color] duration-150 hover:-translate-x-[1px] hover:-translate-y-[1px] hover:border-[var(--retro-border-ink)] hover:text-[var(--text-primary)] hover:shadow-[3px_3px_0_var(--retro-shadow-accent)] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none motion-reduce:transition-none"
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
