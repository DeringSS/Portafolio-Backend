import { useEffect, useState } from 'react';
import { Save } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../context/AuthContext.jsx';
import { useSite } from '../../context/SiteContext.jsx';
import { getPerfil, updatePerfil } from '../../lib/api.js';
import { FeedbackBanner, FileUploadField } from '../../components/admin/AdminUi.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { Card } from '../../components/ui/Card.jsx';
import { FormField, Input, Textarea } from '../../components/ui/FormControls.jsx';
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
  const { t } = useTranslation();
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
      setLoadError(err.message || t('admin.profile.loadError'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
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
      setFeedback({ type: 'success', message: t('admin.profile.updated') });
    } catch (err) {
      const detail = err.details?.map((d) => `${d.path}: ${d.message}`).join(' · ');
      setFeedback({
        type: 'error',
        message: detail || err.message || t('admin.profile.updateError'),
      });
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingState label={t('admin.profile.loading')} />;
  if (loadError) return <ErrorState message={loadError} onRetry={loadData} />;

  return (
    <div>
      <PageHeader
        eyebrow={t('admin.profile.eyebrow')}
        title={t('admin.profile.title')}
        subtitle={t('admin.profile.subtitle')}
      />

      <Card as="form" onSubmit={handleSubmit} padding="md" className="space-y-6 sm:p-7">
        <FeedbackBanner
          type={feedback?.type}
          message={feedback?.message}
          onClose={() => setFeedback(null)}
        />

        <div className="grid gap-5 sm:grid-cols-3">
          <FormField htmlFor="perfil-nombre" label={t('admin.profile.name')} required>
            <Input
              id="perfil-nombre"
              type="text"
              required
              value={form.nombre}
              onChange={(e) => setField('nombre', e.target.value)}
            />
          </FormField>

          <FormField htmlFor="perfil-rol" label={t('admin.profile.roleTitle')} required>
            <Input
              id="perfil-rol"
              type="text"
              required
              value={form.rol_titulo}
              onChange={(e) => setField('rol_titulo', e.target.value)}
            />
          </FormField>

          <FormField htmlFor="perfil-ubicacion" label={t('admin.profile.location')}>
            <Input
              id="perfil-ubicacion"
              type="text"
              maxLength={150}
              value={form.ubicacion}
              onChange={(e) => setField('ubicacion', e.target.value)}
              placeholder={t('admin.profile.locationPlaceholder')}
            />
          </FormField>
        </div>

        <FormField htmlFor="perfil-frase" label={t('admin.profile.headline')}>
          <Input
            id="perfil-frase"
            type="text"
            value={form.frase_diferenciadora}
            onChange={(e) => setField('frase_diferenciadora', e.target.value)}
          />
        </FormField>

        <FormField htmlFor="perfil-bio-corta" label={t('admin.profile.shortBio')}>
          <Textarea
            id="perfil-bio-corta"
            rows={3}
            value={form.bio_corta}
            onChange={(e) => setField('bio_corta', e.target.value)}
          />
        </FormField>

        <FormField htmlFor="perfil-bio-larga" label={t('admin.profile.longBio')}>
          <Textarea
            id="perfil-bio-larga"
            rows={6}
            value={form.bio_larga}
            onChange={(e) => setField('bio_larga', e.target.value)}
          />
        </FormField>

        <FileUploadField
          label={t('admin.profile.photo')}
          value={form.foto_url}
          onChange={(url) => setField('foto_url', url)}
          token={token}
          carpeta="perfil"
        />

        <div className="grid gap-5 sm:grid-cols-2">
          <FormField htmlFor="perfil-cta-texto" label={t('admin.profile.ctaText')}>
            <Input
              id="perfil-cta-texto"
              type="text"
              value={form.cta_texto}
              onChange={(e) => setField('cta_texto', e.target.value)}
              placeholder={t('admin.profile.ctaTextPlaceholder')}
            />
          </FormField>

          <FormField
            htmlFor="perfil-cta-link"
            label={t('admin.profile.ctaLink')}
            hint={t('admin.profile.ctaLinkHint')}
          >
            <Input
              id="perfil-cta-link"
              type="text"
              value={form.cta_link}
              onChange={(e) => setField('cta_link', e.target.value)}
              placeholder="/contacto"
            />
          </FormField>
        </div>

        <div className="grid gap-5 sm:grid-cols-3">
          <FormField htmlFor="perfil-email" label={t('admin.profile.email')}>
            <Input
              id="perfil-email"
              type="email"
              value={form.email}
              onChange={(e) => setField('email', e.target.value)}
            />
          </FormField>

          <FormField htmlFor="perfil-github" label={t('admin.profile.github')}>
            <Input
              id="perfil-github"
              type="url"
              value={form.github_url}
              onChange={(e) => setField('github_url', e.target.value)}
            />
          </FormField>

          <FormField htmlFor="perfil-linkedin" label={t('admin.profile.linkedin')}>
            <Input
              id="perfil-linkedin"
              type="url"
              value={form.linkedin_url}
              onChange={(e) => setField('linkedin_url', e.target.value)}
            />
          </FormField>
        </div>

        <div className="flex justify-end border-t border-[var(--border)] pt-4">
          <Button type="submit" variant="primary" size="md" disabled={saving}>
            <Save className="h-4 w-4" aria-hidden="true" />
            <span>{saving ? t('common.saving') : t('admin.profile.saveChanges')}</span>
          </Button>
        </div>
      </Card>
    </div>
  );
}
