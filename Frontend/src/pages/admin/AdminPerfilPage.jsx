import { useEffect, useState } from 'react';
import { Save } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { useSite } from '../../context/SiteContext.jsx';
import { getPerfil, updatePerfil } from '../../lib/api.js';
import {
  adminPrimaryBtnClass,
  FeedbackBanner,
  FileUploadField,
  FormField,
  inputClass,
  textareaClass,
} from '../../components/admin/AdminUi.jsx';
import { ErrorState, LoadingState, PageHeader } from '../../components/ui/StateViews.jsx';

const INITIAL_FORM = {
  nombre: '',
  rol_titulo: '',
  ubicacion: '',
  frase_diferenciadora: '',
  bio_corta: '',
  bio_larga: '',
  foto_url: '',
  cta_texto: '',
  cta_link: '',
  email: '',
  github_url: '',
  linkedin_url: '',
  cv_url_activo: '',
};

export default function AdminPerfilPage() {
  const { token } = useAuth();
  const { reload } = useSite();
  const [form, setForm] = useState(INITIAL_FORM);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const loadData = async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const p = await getPerfil();
      setForm({
        nombre: p.nombre || '',
        rol_titulo: p.rol_titulo || '',
        ubicacion: p.ubicacion || '',
        frase_diferenciadora: p.frase_diferenciadora || '',
        bio_corta: p.bio_corta || '',
        bio_larga: p.bio_larga || '',
        foto_url: p.foto_url || '',
        cta_texto: p.cta_texto || '',
        cta_link: p.cta_link || '',
        email: p.email || '',
        github_url: p.github_url || '',
        linkedin_url: p.linkedin_url || '',
        cv_url_activo: p.cv_url_activo || '',
      });
    } catch (err) {
      setLoadError(err.message || 'No se pudo cargar el perfil');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const setField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);
    try {
      await updatePerfil(token, {
        nombre: form.nombre.trim(),
        rol_titulo: form.rol_titulo.trim(),
        ubicacion: form.ubicacion || null,
        frase_diferenciadora: form.frase_diferenciadora || null,
        bio_corta: form.bio_corta || null,
        bio_larga: form.bio_larga || null,
        foto_url: form.foto_url || null,
        cta_texto: form.cta_texto || null,
        cta_link: form.cta_link || null,
        email: form.email || null,
        github_url: form.github_url || null,
        linkedin_url: form.linkedin_url || null,
        cv_url_activo: form.cv_url_activo || null,
      });
      await reload();
      setFeedback({ type: 'success', message: 'Perfil actualizado correctamente.' });
    } catch (err) {
      const detail = err.details?.map((d) => `${d.path}: ${d.message}`).join(' · ');
      setFeedback({
        type: 'error',
        message: detail || err.message || 'No se pudo actualizar el perfil.',
      });
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingState label="Cargando perfil..." />;
  if (loadError) return <ErrorState message={loadError} onRetry={loadData} />;

  return (
    <div>
      <PageHeader
        eyebrow="Identidad"
        title="Perfil profesional"
        subtitle="Edita tu información pública, foto y enlaces principales."
      />

      <form
        onSubmit={handleSubmit}
        className="space-y-6 rounded-lg border border-[var(--border)] bg-[var(--surface)] p-6"
      >
        <FeedbackBanner
          type={feedback?.type}
          message={feedback?.message}
          onClose={() => setFeedback(null)}
        />

        <div className="grid gap-5 sm:grid-cols-3">
          <FormField label="Nombre" required>
            <input
              type="text"
              required
              value={form.nombre}
              onChange={(e) => setField('nombre', e.target.value)}
              className={inputClass}
            />
          </FormField>

          <FormField label="Rol / Título profesional" required>
            <input
              type="text"
              required
              value={form.rol_titulo}
              onChange={(e) => setField('rol_titulo', e.target.value)}
              className={inputClass}
            />
          </FormField>

          <FormField label="Ubicación">
            <input
              type="text"
              maxLength={150}
              value={form.ubicacion}
              onChange={(e) => setField('ubicacion', e.target.value)}
              placeholder="Costa Rica"
              className={inputClass}
            />
          </FormField>
        </div>

        <FormField label="Frase diferenciadora">
          <input
            type="text"
            value={form.frase_diferenciadora}
            onChange={(e) => setField('frase_diferenciadora', e.target.value)}
            className={inputClass}
          />
        </FormField>

        <FormField label="Biografía corta (Inicio)">
          <textarea
            rows={3}
            value={form.bio_corta}
            onChange={(e) => setField('bio_corta', e.target.value)}
            className={textareaClass}
          />
        </FormField>

        <FormField label="Biografía larga (Sobre mí)">
          <textarea
            rows={6}
            value={form.bio_larga}
            onChange={(e) => setField('bio_larga', e.target.value)}
            className={textareaClass}
          />
        </FormField>

        <FileUploadField
          label="Foto de perfil (URL o subir)"
          value={form.foto_url}
          onChange={(url) => setField('foto_url', url)}
          token={token}
          carpeta="perfil"
        />

        <div className="grid gap-5 sm:grid-cols-2">
          <FormField label="Texto del botón CTA">
            <input
              type="text"
              value={form.cta_texto}
              onChange={(e) => setField('cta_texto', e.target.value)}
              placeholder="Ej. Solicitar una evaluación"
              className={inputClass}
            />
          </FormField>

          <FormField
            label="Enlace del CTA"
            hint="Acepta URL http/https o ruta relativa (#contacto, /contacto)"
          >
            <input
              type="text"
              value={form.cta_link}
              onChange={(e) => setField('cta_link', e.target.value)}
              placeholder="/contacto"
              className={inputClass}
            />
          </FormField>
        </div>

        <div className="grid gap-5 sm:grid-cols-3">
          <FormField label="Email de contacto">
            <input
              type="email"
              value={form.email}
              onChange={(e) => setField('email', e.target.value)}
              className={inputClass}
            />
          </FormField>

          <FormField label="GitHub URL">
            <input
              type="url"
              value={form.github_url}
              onChange={(e) => setField('github_url', e.target.value)}
              className={inputClass}
            />
          </FormField>

          <FormField label="LinkedIn URL">
            <input
              type="url"
              value={form.linkedin_url}
              onChange={(e) => setField('linkedin_url', e.target.value)}
              className={inputClass}
            />
          </FormField>
        </div>

        <div className="flex justify-end border-t border-[var(--border)] pt-4">
          <button type="submit" disabled={saving} className={adminPrimaryBtnClass}>
            <Save className="h-4 w-4" aria-hidden="true" />
            <span>{saving ? 'Guardando...' : 'Guardar cambios'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
