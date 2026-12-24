import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye, EyeOff, Image as ImageIcon, Pencil, Plus, Trash2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../context/AuthContext.jsx';
import {
  createProyecto,
  createProyectoImagen,
  deleteProyecto,
  deleteProyectoImagen,
  getProyectosAdmin,
  getTecnologias,
  updateProyecto,
  updateProyectoImagen,
} from '../../lib/api.js';
import { CATEGORIAS_PROYECTO } from '../../lib/format.js';
import {
  ConfirmDeleteModal,
  FeedbackBanner,
  FileUploadField,
} from '../../components/admin/AdminUi.jsx';
import { Badge } from '../../components/ui/Badge.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { Card } from '../../components/ui/Card.jsx';
import { DataList, DataRow } from '../../components/ui/DataTable.jsx';
import { FilterButton } from '../../components/ui/FilterButton.jsx';
import { FormField, Input, Select, Textarea } from '../../components/ui/FormControls.jsx';
import { Modal } from '../../components/ui/Modal.jsx';
import {
  EmptyState,
  ErrorState,
  LoadingState,
  PageHeader,
} from '../../components/ui/StateViews.jsx';

const EMPTY_FORM = {
  titulo: '',
  slug: '',
  categoria: 'Universidad',
  cliente: '',
  rol: '',
  estado: 'borrador',
  destacado: false,
  tipo_equipo: '',
  tiempo_desarrollo: '',
  orden: '0',
  fecha_inicio: '',
  fecha_fin: '',
  descripcion_corta: '',
  descripcion: '',
  problema: '',
  solucion: '',
  resultado: '',
  retos_tecnicos: '',
  meta_title: '',
  meta_description: '',
  repo_url: '',
  demo_url: '',
  gif_demo_url: '',
  og_image_url: '',
  tecnologia_ids: [],
};

function toSlug(text) {
  return String(text || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 120);
}

export default function AdminProyectosPage() {
  const { t } = useTranslation();
  const { token } = useAuth();
  const [proyectos, setProyectos] = useState([]);
  const [tecnologias, setTecnologias] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [estadoFiltro, setEstadoFiltro] = useState('todos');

  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const [galleryProyectoId, setGalleryProyectoId] = useState(null);
  const [imgForm, setImgForm] = useState({ url: '', caption: '', orden: '0' });
  const [imgSaving, setImgSaving] = useState(false);
  const [imgFeedback, setImgFeedback] = useState(null);
  const [imgToDelete, setImgToDelete] = useState(null);

  const loadAll = useCallback(
    async (signal) => {
      setLoading(true);
      setError(null);
      try {
        const [proyData, tecData] = await Promise.all([
          getProyectosAdmin(token, {}, signal),
          getTecnologias(undefined, signal),
        ]);
        setProyectos(Array.isArray(proyData) ? proyData : []);
        setTecnologias(Array.isArray(tecData) ? tecData : []);
      } catch (err) {
        if (err.name !== 'AbortError') setError(err.message);
      } finally {
        if (!signal?.aborted) setLoading(false);
      }
    },
    [token]
  );

  useEffect(() => {
    const controller = new AbortController();
    loadAll(controller.signal);
    return () => controller.abort();
  }, [loadAll]);

  const galleryProyecto = useMemo(
    () => proyectos.find((p) => p.id === galleryProyectoId) || null,
    [proyectos, galleryProyectoId]
  );

  const filtrados = useMemo(() => {
    if (estadoFiltro === 'todos') return proyectos;
    return proyectos.filter((p) => p.estado === estadoFiltro);
  }, [proyectos, estadoFiltro]);

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setFormOpen(true);
    setFeedback(null);
  };

  const openEdit = (p) => {
    setEditingId(p.id);
    setForm({
      titulo: p.titulo || '',
      slug: p.slug || '',
      categoria: p.categoria || 'Universidad',
      cliente: p.cliente || '',
      rol: p.rol || '',
      estado: p.estado || 'borrador',
      destacado: Boolean(p.destacado),
      tipo_equipo: p.tipo_equipo || '',
      tiempo_desarrollo: p.tiempo_desarrollo || '',
      orden: p.orden ?? 0,
      fecha_inicio: p.fecha_inicio || '',
      fecha_fin: p.fecha_fin || '',
      descripcion_corta: p.descripcion_corta || '',
      descripcion: p.descripcion || '',
      problema: p.problema || '',
      solucion: p.solucion || '',
      resultado: p.resultado || '',
      retos_tecnicos: p.retos_tecnicos || '',
      meta_title: p.meta_title || '',
      meta_description: p.meta_description || '',
      repo_url: p.repo_url || '',
      demo_url: p.demo_url || '',
      gif_demo_url: p.gif_demo_url || '',
      og_image_url: p.og_image_url || '',
      tecnologia_ids: (p.tecnologias || []).map((tec) => tec.id),
    });
    setFormOpen(true);
    setFeedback(null);
  };

  const toggleTec = (id) => {
    setForm((prev) => ({
      ...prev,
      tecnologia_ids: prev.tecnologia_ids.includes(id)
        ? prev.tecnologia_ids.filter((item) => item !== id)
        : [...prev.tecnologia_ids, id],
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);
    try {
      const payload = {
        titulo: form.titulo.trim(),
        slug: form.slug.trim(),
        categoria: form.categoria.trim(),
        cliente: form.cliente || null,
        rol: form.rol || null,
        estado: form.estado,
        destacado: Boolean(form.destacado),
        tipo_equipo: form.tipo_equipo || null,
        tiempo_desarrollo: form.tiempo_desarrollo || null,
        orden: form.orden === '' ? 0 : Number(form.orden),
        fecha_inicio: form.fecha_inicio || null,
        fecha_fin: form.fecha_fin || null,
        descripcion_corta: form.descripcion_corta.trim(),
        descripcion: form.descripcion || null,
        problema: form.problema || null,
        solucion: form.solucion || null,
        resultado: form.resultado || null,
        retos_tecnicos: form.retos_tecnicos || null,
        meta_title: form.meta_title || null,
        meta_description: form.meta_description || null,
        repo_url: form.repo_url || null,
        demo_url: form.demo_url || null,
        gif_demo_url: form.gif_demo_url || null,
        og_image_url: form.og_image_url || null,
        tecnologia_ids: form.tecnologia_ids,
      };

      if (editingId) {
        await updateProyecto(token, editingId, payload);
        setFeedback({ type: 'success', message: t('admin.projects.updated') });
      } else {
        await createProyecto(token, payload);
        setFeedback({ type: 'success', message: t('admin.projects.created') });
      }
      setFormOpen(false);
      setEditingId(null);
      await loadAll();
    } catch (err) {
      const detail = err.details?.map((d) => `${d.path}: ${d.message}`).join(' · ');
      setFeedback({ type: 'error', message: detail || err.message });
    } finally {
      setSaving(false);
    }
  };

  const handleToggleEstado = async (p) => {
    const nuevoEstado = p.estado === 'publicado' ? 'borrador' : 'publicado';
    setFeedback(null);
    try {
      await updateProyecto(token, p.id, { estado: nuevoEstado });
      const statusLabel =
        nuevoEstado === 'publicado'
          ? t('admin.projects.filterPublished')
          : t('admin.projects.filterDraft');
      setFeedback({
        type: 'success',
        message: t('admin.projects.statusChanged', { title: p.titulo, status: statusLabel }),
      });
      await loadAll();
    } catch (err) {
      setFeedback({ type: 'error', message: err.message });
    }
  };

  const handleDelete = async () => {
    if (!toDelete) return;
    setDeleting(true);
    try {
      await deleteProyecto(token, toDelete.id);
      if (galleryProyectoId === toDelete.id) setGalleryProyectoId(null);
      setToDelete(null);
      setFeedback({ type: 'success', message: t('admin.projects.deleted') });
      await loadAll();
    } catch (err) {
      setFeedback({ type: 'error', message: err.message });
      setToDelete(null);
    } finally {
      setDeleting(false);
    }
  };

  const handleAddImage = async (e) => {
    e.preventDefault();
    if (!galleryProyecto || !imgForm.url) return;
    setImgSaving(true);
    setImgFeedback(null);
    try {
      await createProyectoImagen(token, galleryProyecto.id, {
        url: imgForm.url.trim(),
        caption: imgForm.caption || null,
        orden: imgForm.orden === '' ? 0 : Number(imgForm.orden),
      });
      setImgForm({ url: '', caption: '', orden: '0' });
      setImgFeedback({ type: 'success', message: t('admin.projects.imageAdded') });
      await loadAll();
    } catch (err) {
      setImgFeedback({ type: 'error', message: err.message });
    } finally {
      setImgSaving(false);
    }
  };

  const handleUpdateImageOrder = async (img, newOrden) => {
    if (!galleryProyecto) return;
    try {
      await updateProyectoImagen(token, galleryProyecto.id, img.id, {
        orden: Number(newOrden) || 0,
      });
      await loadAll();
    } catch (err) {
      setImgFeedback({ type: 'error', message: err.message });
    }
  };

  const handleDeleteImage = async () => {
    if (!galleryProyecto || !imgToDelete) return;
    setDeleting(true);
    try {
      await deleteProyectoImagen(token, galleryProyecto.id, imgToDelete.id);
      setImgToDelete(null);
      setImgFeedback({ type: 'success', message: t('admin.projects.imageDeleted') });
      await loadAll();
    } catch (err) {
      setImgFeedback({ type: 'error', message: err.message });
      setImgToDelete(null);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div>
      <PageHeader
        eyebrow={t('admin.projects.eyebrow')}
        title={t('admin.projects.title')}
        subtitle={t('admin.projects.subtitle')}
      />

      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {[
              { id: 'todos', label: t('admin.projects.filterAll') },
              { id: 'publicado', label: t('admin.projects.filterPublished') },
              { id: 'borrador', label: t('admin.projects.filterDraft') },
            ].map((est) => (
              <FilterButton
                key={est.id}
                active={estadoFiltro === est.id}
                onClick={() => setEstadoFiltro(est.id)}
              >
                {est.label}
              </FilterButton>
            ))}
          </div>

          <Button variant="primary" size="md" onClick={openCreate}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>{t('admin.projects.newProject')}</span>
          </Button>
        </div>

        <FeedbackBanner
          type={feedback?.type}
          message={feedback?.message}
          onClose={() => setFeedback(null)}
        />

        {formOpen && (
          <Card
            as="form"
            onSubmit={handleSubmit}
            padding="md"
            className="space-y-5 border-[var(--border-strong)] sm:p-6"
          >
            <div className="flex items-center justify-between border-b border-[var(--border)] pb-3">
              <h2 className="font-display text-lg font-semibold tracking-[-0.02em] text-[var(--text-primary)]">
                {editingId ? t('admin.projects.editProject') : t('admin.projects.newProject')}
              </h2>
              <Button variant="ghost" size="sm" onClick={() => setFormOpen(false)}>
                {t('common.close')}
              </Button>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <FormField htmlFor="proy-title" label={t('admin.projects.titleField')} required>
                <Input
                  id="proy-title"
                  type="text"
                  required
                  maxLength={200}
                  value={form.titulo}
                  onChange={(e) => setForm((p) => ({ ...p, titulo: e.target.value }))}
                />
              </FormField>

              <FormField htmlFor="proy-slug" label={t('admin.projects.slugField')} required>
                <div className="flex gap-2">
                  <Input
                    id="proy-slug"
                    type="text"
                    required
                    maxLength={120}
                    value={form.slug}
                    onChange={(e) => setForm((p) => ({ ...p, slug: e.target.value }))}
                    placeholder="sitio-web-studio"
                    className="font-mono"
                  />
                  <Button
                    variant="secondary"
                    size="md"
                    onClick={() => setForm((p) => ({ ...p, slug: toSlug(p.titulo) }))}
                    className="shrink-0"
                  >
                    {t('admin.projects.generateSlug')}
                  </Button>
                </div>
              </FormField>
            </div>

            <div className="grid gap-4 sm:grid-cols-4">
              <FormField htmlFor="proy-cat" label={t('admin.projects.category')} required>
                <Select
                  id="proy-cat"
                  required
                  value={form.categoria}
                  onChange={(e) => setForm((p) => ({ ...p, categoria: e.target.value }))}
                >
                  {CATEGORIAS_PROYECTO.map((cat) => (
                    <option key={cat} value={cat}>
                      {t(`projectCategories.${cat}`, { defaultValue: cat })}
                    </option>
                  ))}
                </Select>
              </FormField>

              <FormField htmlFor="proy-status" label={t('admin.projects.status')}>
                <Select
                  id="proy-status"
                  value={form.estado}
                  onChange={(e) => setForm((p) => ({ ...p, estado: e.target.value }))}
                >
                  <option value="borrador">{t('admin.projects.filterDraft')}</option>
                  <option value="publicado">{t('admin.projects.filterPublished')}</option>
                </Select>
              </FormField>

              <FormField htmlFor="proy-team" label={t('admin.projects.team')}>
                <Select
                  id="proy-team"
                  value={form.tipo_equipo}
                  onChange={(e) => setForm((p) => ({ ...p, tipo_equipo: e.target.value }))}
                >
                  <option value="">{t('admin.projects.teamUnspecified')}</option>
                  <option value="solo">{t('admin.projects.teamSolo')}</option>
                  <option value="equipo">{t('admin.projects.teamGroup')}</option>
                </Select>
              </FormField>

              <FormField htmlFor="proy-order" label={t('admin.projects.order')}>
                <Input
                  id="proy-order"
                  type="number"
                  min={0}
                  max={9999}
                  value={form.orden}
                  onChange={(e) => setForm((p) => ({ ...p, orden: e.target.value }))}
                />
              </FormField>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <FormField htmlFor="proy-client" label={t('admin.projects.client')}>
                <Input
                  id="proy-client"
                  type="text"
                  maxLength={200}
                  value={form.cliente}
                  onChange={(e) => setForm((p) => ({ ...p, cliente: e.target.value }))}
                  placeholder={t('admin.projects.clientPlaceholder')}
                />
              </FormField>

              <FormField htmlFor="proy-role" label={t('admin.projects.role')}>
                <Input
                  id="proy-role"
                  type="text"
                  maxLength={150}
                  value={form.rol}
                  onChange={(e) => setForm((p) => ({ ...p, rol: e.target.value }))}
                  placeholder={t('admin.projects.rolePlaceholder')}
                />
              </FormField>
            </div>

            <div className="grid gap-4 sm:grid-cols-4">
              <FormField htmlFor="proy-start" label={t('admin.projects.startDate')}>
                <Input
                  id="proy-start"
                  type="date"
                  value={form.fecha_inicio}
                  onChange={(e) => setForm((p) => ({ ...p, fecha_inicio: e.target.value }))}
                />
              </FormField>

              <FormField htmlFor="proy-end" label={t('admin.projects.endDate')}>
                <Input
                  id="proy-end"
                  type="date"
                  value={form.fecha_fin}
                  onChange={(e) => setForm((p) => ({ ...p, fecha_fin: e.target.value }))}
                />
              </FormField>

              <FormField htmlFor="proy-time" label={t('admin.projects.devTime')}>
                <Input
                  id="proy-time"
                  type="text"
                  maxLength={100}
                  value={form.tiempo_desarrollo}
                  onChange={(e) => setForm((p) => ({ ...p, tiempo_desarrollo: e.target.value }))}
                  placeholder={t('admin.projects.devTimePlaceholder')}
                />
              </FormField>

              <div className="flex items-end pb-2">
                <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-[var(--text-primary)]">
                  <input
                    type="checkbox"
                    checked={form.destacado}
                    onChange={(e) => setForm((p) => ({ ...p, destacado: e.target.checked }))}
                    className="h-4 w-4 accent-[var(--accent)]"
                  />
                  <span>{t('admin.projects.featured')}</span>
                </label>
              </div>
            </div>

            <FormField htmlFor="proy-short" label={t('admin.projects.shortDesc')} required>
              <Textarea
                id="proy-short"
                rows={2}
                required
                maxLength={500}
                value={form.descripcion_corta}
                onChange={(e) => setForm((p) => ({ ...p, descripcion_corta: e.target.value }))}
              />
            </FormField>

            <FormField htmlFor="proy-desc" label={t('admin.projects.generalDesc')}>
              <Textarea
                id="proy-desc"
                rows={3}
                value={form.descripcion}
                onChange={(e) => setForm((p) => ({ ...p, descripcion: e.target.value }))}
              />
            </FormField>

            <div className="grid gap-4 sm:grid-cols-2">
              <FormField htmlFor="proy-prob" label={t('admin.projects.problem')}>
                <Textarea
                  id="proy-prob"
                  rows={3}
                  value={form.problema}
                  onChange={(e) => setForm((p) => ({ ...p, problema: e.target.value }))}
                />
              </FormField>

              <FormField htmlFor="proy-sol" label={t('admin.projects.solution')}>
                <Textarea
                  id="proy-sol"
                  rows={3}
                  value={form.solucion}
                  onChange={(e) => setForm((p) => ({ ...p, solucion: e.target.value }))}
                />
              </FormField>

              <FormField htmlFor="proy-res" label={t('admin.projects.result')}>
                <Textarea
                  id="proy-res"
                  rows={3}
                  value={form.resultado}
                  onChange={(e) => setForm((p) => ({ ...p, resultado: e.target.value }))}
                />
              </FormField>

              <FormField htmlFor="proy-chal" label={t('admin.projects.challenges')}>
                <Textarea
                  id="proy-chal"
                  rows={3}
                  value={form.retos_tecnicos}
                  onChange={(e) => setForm((p) => ({ ...p, retos_tecnicos: e.target.value }))}
                />
              </FormField>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <FormField
                htmlFor="proy-meta-t"
                label={t('admin.projects.metaTitle')}
                hint={t('admin.projects.metaTitleHint')}
              >
                <Input
                  id="proy-meta-t"
                  type="text"
                  maxLength={160}
                  value={form.meta_title}
                  onChange={(e) => setForm((p) => ({ ...p, meta_title: e.target.value }))}
                />
              </FormField>

              <FormField
                htmlFor="proy-meta-d"
                label={t('admin.projects.metaDesc')}
                hint={t('admin.projects.metaDescHint')}
              >
                <Input
                  id="proy-meta-d"
                  type="text"
                  maxLength={320}
                  value={form.meta_description}
                  onChange={(e) => setForm((p) => ({ ...p, meta_description: e.target.value }))}
                />
              </FormField>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <FormField htmlFor="proy-repo" label={t('admin.projects.repoUrl')}>
                <Input
                  id="proy-repo"
                  type="url"
                  value={form.repo_url}
                  onChange={(e) => setForm((p) => ({ ...p, repo_url: e.target.value }))}
                />
              </FormField>

              <FormField htmlFor="proy-demo" label={t('admin.projects.demoUrl')}>
                <Input
                  id="proy-demo"
                  type="url"
                  value={form.demo_url}
                  onChange={(e) => setForm((p) => ({ ...p, demo_url: e.target.value }))}
                />
              </FormField>

              <FormField htmlFor="proy-gif" label={t('admin.projects.gifUrl')}>
                <Input
                  id="proy-gif"
                  type="url"
                  value={form.gif_demo_url}
                  onChange={(e) => setForm((p) => ({ ...p, gif_demo_url: e.target.value }))}
                />
              </FormField>
            </div>

            <FileUploadField
              label={t('admin.projects.coverImage')}
              value={form.og_image_url}
              onChange={(url) => setForm((p) => ({ ...p, og_image_url: url }))}
              token={token}
              carpeta="proyecto"
            />

            <FormField label={t('admin.projects.associatedTechs')}>
              {tecnologias.length === 0 ? (
                <div className="rounded-[2px] border border-[var(--border)] bg-[var(--bg)] px-4 py-3 text-xs text-[var(--text-secondary)]">
                  {t('admin.noTechsPrefix')}{' '}
                  <Link
                    to="/admin/tecnologias"
                    className="font-medium text-[var(--accent-text)] underline"
                  >
                    {t('admin.goToTechs')}
                  </Link>
                  .
                </div>
              ) : (
                <div className="flex flex-wrap gap-2 rounded-[2px] border border-[var(--border)] bg-[var(--bg)] p-3">
                  {tecnologias.map((tec) => (
                    <FilterButton
                      key={tec.id}
                      variant="subtle"
                      active={form.tecnologia_ids.includes(tec.id)}
                      onClick={() => toggleTec(tec.id)}
                    >
                      {tec.nombre}
                    </FilterButton>
                  ))}
                </div>
              )}
            </FormField>

            <div className="flex justify-end gap-3 border-t border-[var(--border)] pt-4">
              <Button variant="secondary" size="md" onClick={() => setFormOpen(false)}>
                {t('common.cancel')}
              </Button>
              <Button type="submit" variant="primary" size="md" disabled={saving}>
                {saving
                  ? t('common.saving')
                  : editingId
                  ? t('admin.projects.updateBtn')
                  : t('admin.projects.createBtn')}
              </Button>
            </div>
          </Card>
        )}

        {loading ? (
          <LoadingState label={t('admin.projects.loading')} />
        ) : error ? (
          <ErrorState message={error} onRetry={() => loadAll()} />
        ) : filtrados.length === 0 ? (
          <EmptyState
            title={t('admin.projects.emptyTitle')}
            description={t('admin.projects.emptyDesc')}
          />
        ) : (
          <DataList>
            {filtrados.map((p) => (
              <DataRow key={p.id}>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant={p.estado === 'publicado' ? 'success' : 'accent'}>
                      {p.estado === 'publicado'
                        ? t('admin.projects.filterPublished')
                        : t('admin.projects.filterDraft')}
                    </Badge>
                    <Badge variant="neutral">
                      {t(`projectCategories.${p.categoria}`, { defaultValue: p.categoria })}
                    </Badge>
                    {p.destacado && (
                      <Badge variant="gold">{t('admin.projects.featuredBadge')}</Badge>
                    )}
                  </div>
                  <p className="font-display mt-1.5 text-base font-semibold text-[var(--text-primary)]">
                    {p.titulo}
                  </p>
                  <p className="font-mono text-xs text-[var(--text-muted)]">
                    /{p.slug} · {t('admin.projects.imagesCount', { count: p.imagenes?.length || 0 })} ·{' '}
                    {t('admin.projects.techsCount', { count: p.tecnologias?.length || 0 })}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => handleToggleEstado(p)}
                    title={
                      p.estado === 'publicado'
                        ? t('admin.projects.hideTitle')
                        : t('admin.projects.publishTitle')
                    }
                  >
                    {p.estado === 'publicado' ? (
                      <>
                        <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{t('admin.projects.hide')}</span>
                      </>
                    ) : (
                      <>
                        <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{t('admin.projects.publish')}</span>
                      </>
                    )}
                  </Button>

                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => {
                      setGalleryProyectoId(p.id);
                      setImgFeedback(null);
                    }}
                  >
                    <ImageIcon className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{t('admin.projects.images')}</span>
                  </Button>

                  <Button
                    variant="secondary"
                    size="icon"
                    aria-label={`${t('common.edit')} ${p.titulo}`}
                    onClick={() => openEdit(p)}
                  >
                    <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                  </Button>

                  <Button
                    variant="dangerOutline"
                    size="icon"
                    aria-label={`${t('common.delete')} ${p.titulo}`}
                    onClick={() => setToDelete(p)}
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </Button>
                </div>
              </DataRow>
            ))}
          </DataList>
        )}
      </div>

      {/* Modal de galería del proyecto */}
      <Modal
        open={Boolean(galleryProyecto)}
        onClose={() => setGalleryProyectoId(null)}
        size="lg"
        title={
          galleryProyecto
            ? t('admin.projects.galleryTitle', { title: galleryProyecto.titulo })
            : ''
        }
        description={t('admin.projects.galleryDesc')}
        closeLabel={t('admin.projects.closeGallery')}
      >
        <div className="space-y-5">
          <FeedbackBanner
            type={imgFeedback?.type}
            message={imgFeedback?.message}
            onClose={() => setImgFeedback(null)}
          />

          <form
            onSubmit={handleAddImage}
            className="space-y-3 rounded-[2px] border border-[var(--border)] bg-[var(--surface)] p-4"
          >
            <FileUploadField
              label={t('admin.projects.imageField')}
              required
              value={imgForm.url}
              onChange={(url) => setImgForm((p) => ({ ...p, url }))}
              token={token}
              carpeta="proyecto"
            />

            <div className="grid gap-3 sm:grid-cols-3">
              <div className="sm:col-span-2">
                <FormField htmlFor="img-caption" label={t('admin.projects.caption')}>
                  <Input
                    id="img-caption"
                    type="text"
                    maxLength={300}
                    value={imgForm.caption}
                    onChange={(e) => setImgForm((p) => ({ ...p, caption: e.target.value }))}
                  />
                </FormField>
              </div>
              <FormField htmlFor="img-order" label={t('admin.projects.order')}>
                <Input
                  id="img-order"
                  type="number"
                  min={0}
                  max={9999}
                  value={imgForm.orden}
                  onChange={(e) => setImgForm((p) => ({ ...p, orden: e.target.value }))}
                />
              </FormField>
            </div>

            <div className="flex justify-end">
              <Button
                type="submit"
                variant="primary"
                size="sm"
                disabled={imgSaving || !imgForm.url}
              >
                {imgSaving ? t('admin.projects.addingImage') : t('admin.projects.addImage')}
              </Button>
            </div>
          </form>

          <div className="space-y-3">
            {galleryProyecto?.imagenes?.length === 0 ? (
              <p className="py-4 text-center text-sm text-[var(--text-muted)]">
                {t('admin.projects.emptyGallery')}
              </p>
            ) : (
              galleryProyecto?.imagenes?.map((img) => (
                <div
                  key={img.id}
                  className="flex items-center justify-between gap-3 rounded-[2px] border border-[var(--border)] bg-[var(--bg)] p-3"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <img
                      src={img.url}
                      alt={img.caption || ''}
                      className="h-14 w-20 shrink-0 rounded-[2px] border border-[var(--border)] object-cover"
                    />
                    <div className="min-w-0">
                      <p className="truncate text-xs font-medium text-[var(--text-primary)]">
                        {img.caption || t('admin.projects.noCaption')}
                      </p>
                      <div className="mt-1 flex items-center gap-2 text-xs text-[var(--text-muted)]">
                        <span>{t('admin.projects.orderLabel')}</span>
                        <input
                          type="number"
                          min={0}
                          max={9999}
                          defaultValue={img.orden ?? 0}
                          onBlur={(e) => handleUpdateImageOrder(img, e.target.value)}
                          className="w-16 rounded-[3px] border border-[var(--border)] bg-[var(--surface-elevated)] px-2 py-0.5 font-mono text-xs text-[var(--text-primary)] focus-visible:border-[var(--accent)] focus-visible:ring-2 focus-visible:ring-[var(--accent)]/30 focus-visible:outline-none"
                        />
                      </div>
                    </div>
                  </div>

                  <Button
                    variant="dangerOutline"
                    size="icon"
                    aria-label={t('admin.projects.deleteImage')}
                    onClick={() => setImgToDelete(img)}
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </Button>
                </div>
              ))
            )}
          </div>
        </div>
      </Modal>

      <ConfirmDeleteModal
        open={Boolean(toDelete)}
        title={t('admin.projects.deleteTitle')}
        description={t('admin.projects.deleteDesc', { title: toDelete?.titulo })}
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setToDelete(null)}
      />

      <ConfirmDeleteModal
        open={Boolean(imgToDelete)}
        title={t('admin.projects.deleteImage')}
        description={t('admin.projects.deleteImageDesc')}
        loading={deleting}
        onConfirm={handleDeleteImage}
        onCancel={() => setImgToDelete(null)}
      />
    </div>
  );
}
