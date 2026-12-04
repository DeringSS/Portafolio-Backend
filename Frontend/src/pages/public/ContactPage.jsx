import { useState } from 'react';
import { CheckCircle2, Github, Linkedin, Mail, Send, ShieldAlert } from 'lucide-react';
import { useSite } from '../../context/SiteContext.jsx';
import { enviarMensaje } from '../../lib/api.js';
import { MotionSection } from '../../components/ui/MotionSection.jsx';
import { PageHeader } from '../../components/ui/StateViews.jsx';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function ContactPage() {
  const { perfil } = useSite();
  const [form, setForm] = useState({
    nombre: '',
    email: '',
    mensaje: '',
    website: '',
  });
  const [sending, setSending] = useState(false);
  const [errorMsg, setErrorMsg] = useState(null);
  const [sent, setSent] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errorMsg) setErrorMsg(null);
    if (sent) setSent(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg(null);
    setSent(false);

    const nombre = form.nombre.trim();
    const email = form.email.trim();
    const mensaje = form.mensaje.trim();

    if (nombre.length < 2 || nombre.length > 100) {
      setErrorMsg('El nombre debe tener entre 2 y 100 caracteres.');
      return;
    }
    if (!EMAIL_REGEX.test(email)) {
      setErrorMsg('Ingresa un correo electrónico válido.');
      return;
    }
    if (mensaje.length < 10 || mensaje.length > 2000) {
      setErrorMsg('El mensaje debe tener entre 10 y 2000 caracteres.');
      return;
    }
    if (/[<>]/.test(nombre) || /[<>]/.test(mensaje)) {
      setErrorMsg('No se permiten caracteres HTML (< o >) en el formulario.');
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
        setErrorMsg(
          'Has enviado varios mensajes seguidos. Por favor espera unos minutos antes de intentar de nuevo.'
        );
      } else if (err.details?.length) {
        setErrorMsg(err.details.map((d) => d.message).join(' '));
      } else {
        setErrorMsg(err.message || 'No se pudo enviar el mensaje.');
      }
    } finally {
      setSending(false);
    }
  };

  return (
    <MotionSection>
      <PageHeader
        eyebrow="Hablemos"
        title="Contacto"
        subtitle="¿Necesitas una auditoría de seguridad, análisis de vulnerabilidades o consultoría freelance?"
      />

      <div className="grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <form
            onSubmit={handleSubmit}
            noValidate
            className="space-y-5 rounded-xl border border-[#242424] bg-[#171717] p-6 sm:p-8"
          >
            {/* Honeypot oculto contra bots */}
            <div className="sr-only" aria-hidden="true">
              <label htmlFor="website">Sitio web</label>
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
              <label htmlFor="nombre" className="mb-2 block text-sm font-medium text-[#E6B766]">
                Nombre completo
              </label>
              <input
                id="nombre"
                name="nombre"
                type="text"
                required
                maxLength={100}
                value={form.nombre}
                onChange={handleChange}
                placeholder="Tu nombre o empresa"
                className="w-full rounded-lg border border-[#2C2C2C] bg-[#131313] px-4 py-2.5 text-sm text-[#F3F0EA] placeholder-[#6F6A62] transition focus:border-[#E6B766] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="email" className="mb-2 block text-sm font-medium text-[#E6B766]">
                Correo electrónico
              </label>
              <input
                id="email"
                name="email"
                type="email"
                required
                maxLength={254}
                value={form.email}
                onChange={handleChange}
                placeholder="nombre@empresa.com"
                className="w-full rounded-lg border border-[#2C2C2C] bg-[#131313] px-4 py-2.5 text-sm text-[#F3F0EA] placeholder-[#6F6A62] transition focus:border-[#E6B766] focus:outline-none"
              />
            </div>

            <div>
              <div className="mb-2 flex items-center justify-between">
                <label htmlFor="mensaje" className="text-sm font-medium text-[#E6B766]">
                  Mensaje
                </label>
                <span className="text-xs text-[#8E887E]">{form.mensaje.length} / 2000</span>
              </div>
              <textarea
                id="mensaje"
                name="mensaje"
                rows={6}
                required
                maxLength={2000}
                value={form.mensaje}
                onChange={handleChange}
                placeholder="Cuéntame sobre el alcance del proyecto, aplicación o evaluación que necesitas..."
                className="w-full resize-y rounded-lg border border-[#2C2C2C] bg-[#131313] px-4 py-3 text-sm text-[#F3F0EA] placeholder-[#6F6A62] transition focus:border-[#E6B766] focus:outline-none"
              />
            </div>

            {errorMsg && (
              <div
                className="flex items-start gap-2.5 rounded-lg border border-[#D33636]/50 bg-[#1F1414] px-4 py-3 text-sm text-[#F3F0EA]"
                role="alert"
              >
                <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#D33636]" />
                <span>{errorMsg}</span>
              </div>
            )}

            {sent && (
              <div
                className="flex items-start gap-2.5 rounded-lg border border-emerald-500/40 bg-emerald-950/30 px-4 py-3 text-sm text-emerald-200"
                role="status"
              >
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                <span>Mensaje enviado correctamente. Te responderé a la brevedad.</span>
              </div>
            )}

            <button
              type="submit"
              disabled={sending}
              className="inline-flex items-center gap-2 rounded-lg bg-[#D33636] px-6 py-3 text-sm font-medium text-[#F3F0EA] transition hover:bg-[#b82b2b] disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Send className="h-4 w-4" />
              <span>{sending ? 'Enviando...' : 'Enviar mensaje'}</span>
            </button>
          </form>
        </div>

        <aside className="space-y-4">
          <div className="rounded-xl border border-[#242424] bg-[#171717] p-6">
            <h2 className="font-[family-name:var(--font-display)] text-lg font-semibold text-[#E6B766]">
              Canales directos
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#B5AFA4]">
              También puedes contactarme directamente por correo o revisar mis perfiles técnicos.
            </p>

            <div className="mt-5 space-y-3 text-sm">
              {perfil?.email && (
                <a
                  href={`mailto:${perfil.email}`}
                  className="flex items-center gap-3 rounded-lg border border-[#262626] bg-[#131313] px-3.5 py-2.5 text-[#CFC9BE] transition hover:border-[#E6B766]/60 hover:text-[#E6B766]"
                >
                  <Mail className="h-4 w-4 shrink-0 text-[#E6B766]" />
                  <span className="truncate">{perfil.email}</span>
                </a>
              )}
              {perfil?.github_url && (
                <a
                  href={perfil.github_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 rounded-lg border border-[#262626] bg-[#131313] px-3.5 py-2.5 text-[#CFC9BE] transition hover:border-[#E6B766]/60 hover:text-[#E6B766]"
                >
                  <Github className="h-4 w-4 shrink-0 text-[#E6B766]" />
                  <span>GitHub</span>
                </a>
              )}
              {perfil?.linkedin_url && (
                <a
                  href={perfil.linkedin_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 rounded-lg border border-[#262626] bg-[#131313] px-3.5 py-2.5 text-[#CFC9BE] transition hover:border-[#E6B766]/60 hover:text-[#E6B766]"
                >
                  <Linkedin className="h-4 w-4 shrink-0 text-[#E6B766]" />
                  <span>LinkedIn</span>
                </a>
              )}
            </div>
          </div>
        </aside>
      </div>
    </MotionSection>
  );
}
