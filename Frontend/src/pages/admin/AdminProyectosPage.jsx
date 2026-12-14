import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye, EyeOff, Image as ImageIcon, Pencil, Plus, Trash2, X } from 'lucide-react';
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
  adminPrimaryBtnClass,
  ConfirmDeleteModal,
  FeedbackBanner,
  FileUploadField,
  FormField,
  inputClass,
  selectClass,
  textareaClass,
} from '../../components/admin/AdminUi.jsx';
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
      tecnologia_ids: (p.tecnologias || []).map((t) => t.id),
    });
    setFormOpen(true);
    setFeedback(null);
  };

  const toggleTec = (id) => {
    setForm((prev) => ({
      ...prev,
      tecnologia_ids: prev.tecnologia_ids.includes(id)
        ? prev.tecnologia_ids.filter((t) => t !== id)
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
        setFeedback({ type: 'success', message: 'Proyecto actualizado.' });
      } else {
        await createProyecto(token, payload);
        setFeedback({ type: 'success', message: 'Proyecto creado.' });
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
      setFeedback({
        type: 'success',
        message: `"${p.titulo}" ahora está en estado ${nuevoEstado}.`,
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
      setFeedback({ type: 'success', message: 'Proyecto eliminado.' });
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
      setImgFeedback({ type: 'success', message: 'Imagen agregada al proyecto.' });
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
      setImgFeedback({ type: 'success', message: 'Imagen eliminada.' });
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
        eyebrow="Casos de estudio"
        title="Proyectos"
        subtitle="Crea proyectos en borrador, publícalos cuando estén listos y gestiona su galería."
      />

      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {['todos', 'publicado', 'borrador'].map((est) => (
              <button
                key={est}
                type="button"
                onClick={() => setEstadoFiltro(est)}
                className={`rounded-md px-3.5 py-1.5 text-xs font-medium capitalize transition-colors ${
                  estadoFiltro === est
                    ? 'bg-[var(--cta-bg)] text-[var(--cta-text)]'
                    : 'border border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'
                }`}
              >
                {est}
              </button>
            ))}
          </div>

          <button type="button" onClick={openCreate} className={adminPrimaryBtnClass}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Nuevo proyecto</span>
          </button>
        </div>

        <FeedbackBanner
          type={feedback?.type}
          message={feedback?.message}
          onClose={() => setFeedback(null)}
        />

        {formOpen && (
          <form
            onSubmit={handleSubmit}
            className="space-y-5 rounded-lg border border-[var(--accent)]/40 bg-[var(--surface)] p-6"
          >
            <div className="flex items-center justify-between border-b border-[var(--border)] pb-3">
              <h2 className="text-lg font-semibold tracking-[-0.02em] text-[var(--text-primary)]">
                {editingId ? 'Editar proyecto' : 'Nuevo proyecto'}
              </h2>
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                className="font-mono text-xs text-[var(--text-muted)] transition-colors hover:text-[var(--text-primary)]"
              >
                Cerrar
              </button>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <FormField label="Título" required>
                <input
                  type="text"
                  required
                  maxLength={200}
                  value={form.titulo}
                  onChange={(e) => setForm((p) => ({ ...p, titulo: e.target.value }))}
                  className={inputClass}
                />
              </FormField>

              <FormField label="Slug (URL kebab-case)" required>
                <div className="flex gap-2">
                  <input
                    type="text"
                    required
                    maxLength={120}
                    value={form.slug}
                    onChange={(e) => setForm((p) => ({ ...p, slug: e.target.value }))}
                    placeholder="auditoria-api-fintech"
                    className={`${inputClass} font-mono`}
                  />
                  <button
                    type="button"
                    onClick={() => setForm((p) => ({ ...p, slug: toSlug(p.titulo) }))}
                    className="shrink-0 rounded-md border border-[var(--border-strong)] bg-[var(--surface-subtle)] px-3 font-mono text-xs text-[var(--accent-text)] transition-colors hover:border-[var(--accent)]"
                  >
                    Generar
                  </button>
                </div>
              </FormField>
            </div>

            <div className="grid gap-4 sm:grid-cols-4">
              <FormField label="Categoría" required>
                <select
                  required
                  value={form.categoria}
                  onChange={(e) => setForm((p) => ({ ...p, categoria: e.target.value }))}
                  className={selectClass}
                >
                  {CATEGORIAS_PROYECTO.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </FormField>

              <FormField label="Estado">
                <select
                  value={form.estado}
                  onChange={(e) => setForm((p) => ({ ...p, estado: e.target.value }))}
                  className={selectClass}
                >
                  <option value="borrador">Borrador</option>
                  <option value="publicado">Publicado</option>
                </select>
              </FormField>

              <FormField label="Equipo">
                <select
                  value={form.tipo_equipo}
                  onChange={(e) => setForm((p) => ({ ...p, tipo_equipo: e.target.value }))}
                  className={selectClass}
                >
                  <option value="">Sin especificar</option>
                  <option value="solo">Individual</option>
                  <option value="equipo">En equipo</option>
                </select>
              </FormField>

              <FormField label="Orden">
                <input
                  type="number"
                  min={0}
                  max={9999}
                  value={form.orden}
                  onChange={(e) => setForm((p) => ({ ...p, orden: e.target.value }))}
                  className={inputClass}
                />
              </FormField>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <FormField label="Cliente">
                <input
                  type="text"
                  maxLength={200}
                  value={form.cliente}
                  onChange={(e) => setForm((p) => ({ ...p, cliente: e.target.value }))}
                  placeholder="Ej. Municipalidad de Cañas"
                  className={inputClass}
                />
              </FormField>

              <FormField label="Mi rol">
                <input
                  type="text"
                  maxLength={150}
                  value={form.rol}
                  onChange={(e) => setForm((p) => ({ ...p, rol: e.target.value }))}
                  placeholder="Ej. Desarrollador Backend"
                  className={inputClass}
                />
              </FormField>
            </div>

            <div className="grid gap-4 sm:grid-cols-4">
              <FormField label="Fecha inicio">
                <input
                  type="date"
                  value={form.fecha_inicio}
                  onChange={(e) => setForm((p) => ({ ...p, fecha_inicio: e.target.value }))}
                  className={inputClass}
                />
              </FormField>

              <FormField label="Fecha fin">
                <input
                  type="date"
                  value={form.fecha_fin}
                  onChange={(e) => setForm((p) => ({ ...p, fecha_fin: e.target.value }))}
                  className={inputClass}
                />
              </FormField>

              <FormField label="Tiempo de desarrollo">
                <input
                  type="text"
                  maxLength={100}
                  value={form.tiempo_desarrollo}
                  onChange={(e) => setForm((p) => ({ ...p, tiempo_desarrollo: e.target.value }))}
                  placeholder="Ej. 3 semanas"
                  className={inputClass}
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
                  <span>Proyecto destacado</span>
                </label>
              </div>
            </div>

            <FormField label="Descripción corta" required>
              <textarea
                rows={2}
                required
                maxLength={500}
                value={form.descripcion_corta}
                onChange={(e) => setForm((p) => ({ ...p, descripcion_corta: e.target.value }))}
                className={textareaClass}
              />
            </FormField>

            <FormField label="Descripción general">
              <textarea
                rows={3}
                value={form.descripcion}
                onChange={(e) => setForm((p) => ({ ...p, descripcion: e.target.value }))}
                className={textareaClass}
              />
            </FormField>

            <div className="grid gap-4 sm:grid-cols-2">
              <FormField label="Problema">
                <textarea
                  rows={3}
                  value={form.problema}
                  onChange={(e) => setForm((p) => ({ ...p, problema: e.target.value }))}
                  className={textareaClass}
                />
              </FormField>

              <FormField label="Solución">
                <textarea
                  rows={3}
                  value={form.solucion}
                  onChange={(e) => setForm((p) => ({ ...p, solucion: e.target.value }))}
                  className={textareaClass}
                />
              </FormField>

              <FormField label="Resultado">
                <textarea
                  rows={3}
                  value={form.resultado}
                  onChange={(e) => setForm((p) => ({ ...p, resultado: e.target.value }))}
                  className={textareaClass}
                />
              </FormField>

              <FormField label="Retos técnicos">
                <textarea
                  rows={3}
                  value={form.retos_tecnicos}
                  onChange={(e) => setForm((p) => ({ ...p, retos_tecnicos: e.target.value }))}
                  className={textareaClass}
                />
              </FormField>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <FormField label="Meta Title (SEO)" hint="Máximo 160 caracteres">
                <input
                  type="text"
                  maxLength={160}
                  value={form.meta_title}
                  onChange={(e) => setForm((p) => ({ ...p, meta_title: e.target.value }))}
                  className={inputClass}
                />
              </FormField>

              <FormField label="Meta Description (SEO)" hint="Máximo 320 caracteres">
                <input
                  type="text"
                  maxLength={320}
                  value={form.meta_description}
                  onChange={(e) => setForm((p) => ({ ...p, meta_description: e.target.value }))}
                  className={inputClass}
                />
              </FormField>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <FormField label="Repositorio URL">
                <input
                  type="url"
                  value={form.repo_url}
                  onChange={(e) => setForm((p) => ({ ...p, repo_url: e.target.value }))}
                  className={inputClass}
                />
              </FormField>

              <FormField label="Demo URL">
                <input
                  type="url"
                  value={form.demo_url}
                  onChange={(e) => setForm((p) => ({ ...p, demo_url: e.target.value }))}
                  className={inputClass}
                />
              </FormField>

              <FormField label="GIF Demo URL">
                <input
                  type="url"
                  value={form.gif_demo_url}
                  onChange={(e) => setForm((p) => ({ ...p, gif_demo_url: e.target.value }))}
                  className={inputClass}
                />
              </FormField>
            </div>

            <FileUploadField
              label="Imagen de portada / OG Image"
              value={form.og_image_url}
              onChange={(url) => setForm((p) => ({ ...p, og_image_url: url }))}
              token={token}
              carpeta="proyecto"
            />

            <FormField label="Tecnologías asociadas">
              {tecnologias.length === 0 ? (
                <div className="rounded-md border border-[var(--border)] bg-[var(--bg)] px-4 py-3 text-xs text-[var(--text-secondary)]">
                  Aún no hay tecnologías registradas en el catálogo. Agrégalas primero en{' '}
                  <Link
                    to="/admin/tecnologias"
                    className="font-medium text-[var(--accent-text)] underline"
                  >
                    Ir a Tecnologías
                  </Link>
                  .
                </div>
              ) : (
                <div className="flex flex-wrap gap-2 rounded-md border border-[var(--border)] bg-[var(--bg)] p-3">
                  {tecnologias.map((tec) => {
                    const selected = form.tecnologia_ids.includes(tec.id);
                    return (
                      <button
                        key={tec.id}
                        type="button"
                        onClick={() => toggleTec(tec.id)}
                        className={`rounded-md px-2.5 py-1 font-mono text-xs transition-colors ${
                          selected
                            ? 'border border-[var(--accent)]/50 bg-[var(--accent-soft)] text-[var(--accent-text)]'
                            : 'border border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'
                        }`}
                      >
                        {tec.nombre}
                      </button>
                    );
                  })}
                </div>
              )}
            </FormField>

            <div className="flex justify-end gap-3 border-t border-[var(--border)] pt-4">
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                className="rounded-md border border-[var(--border-strong)] px-4 py-2 text-sm text-[var(--text-secondary)] transition-colors hover:bg-[var(--surface-subtle)] hover:text-[var(--text-primary)]"
              >
                Cancelar
              </button>
              <button type="submit" disabled={saving} className={adminPrimaryBtnClass}>
                {saving
                  ? 'Guardando...'
                  : editingId
                  ? 'Actualizar proyecto'
                  : 'Crear proyecto'}
              </button>
            </div>
          </form>
        )}

        {loading ? (
          <LoadingState label="Cargando proyectos..." />
        ) : error ? (
          <ErrorState message={error} onRetry={() => loadAll()} />
        ) : filtrados.length === 0 ? (
          <EmptyState
            title="Sin proyectos"
            description="No hay proyectos en esta vista. Crea uno con el botón superior."
          />
        ) : (
          <div className="space-y-3">
            {filtrados.map((p) => (
              <div
                key={p.id}
                className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-[var(--border)] bg-[var(--surface)] p-4 transition-colors hover:border-[var(--border-strong)]"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-md border px-2 py-0.5 font-mono text-[11px] font-medium uppercase ${
                        p.estado === 'publicado'
                          ? 'border-[var(--success-border)] bg-[var(--success-soft)] text-[var(--success)]'
                          : 'border-[var(--accent)]/35 bg-[var(--accent-soft)] text-[var(--accent-text)]'
                      }`}
                    >
                      {p.estado}
                    </span>
                    <span className="font-mono text-xs text-[var(--text-muted)]">
                      {p.categoria}
                    </span>
                    {p.destacado && (
                      <span className="font-mono text-[11px] font-medium text-[var(--accent-text)]">
                        ★ Destacado
                      </span>
                    )}
                  </div>
                  <p className="mt-1.5 text-base font-semibold text-[var(--text-primary)]">
                    {p.titulo}
                  </p>
                  <p className="font-mono text-xs text-[var(--text-muted)]">
                    /{p.slug} · {p.imagenes?.length || 0} imágenes · {p.tecnologias?.length || 0}{' '}
                    tecnologías
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleToggleEstado(p)}
                    title={p.estado === 'publicado' ? 'Pasar a borrador' : 'Publicar'}
                    className="inline-flex items-center gap-1.5 rounded-md border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1.5 text-xs text-[var(--text-secondary)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent-text)]"
                  >
                    {p.estado === 'publicado' ? (
                      <>
                        <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Ocultar</span>
                      </>
                    ) : (
                      <>
                        <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Publicar</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setGalleryProyectoId(p.id);
                      setImgFeedback(null);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-md border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1.5 text-xs text-[var(--text-secondary)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent-text)]"
                  >
                    <ImageIcon className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Imágenes</span>
                  </button>

                  <button
                    type="button"
                    aria-label={`Editar ${p.titulo}`}
                    onClick={() => openEdit(p)}
                    className="rounded-md border border-[var(--border)] bg-[var(--bg)] p-2 text-[var(--text-secondary)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent-text)]"
                  >
                    <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>

                  <button
                    type="button"
                    aria-label={`Eliminar ${p.titulo}`}
                    onClick={() => setToDelete(p)}
                    className="rounded-md border border-[var(--border)] bg-[var(--bg)] p-2 text-[var(--text-secondary)] transition-colors hover:border-[var(--danger)] hover:text-[var(--danger)]"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modal de galería del proyecto */}
      {galleryProyecto && (
        <div
          className="fixed inset-0 z-40 flex items-center justify-center bg-black/70 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-lg border border-[var(--border)] bg-[var(--surface)] p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between border-b border-[var(--border)] pb-3">
              <div>
                <h3 className="text-lg font-semibold tracking-[-0.02em] text-[var(--text-primary)]">
                  Imágenes de {galleryProyecto.titulo}
                </h3>
                <p className="font-mono text-xs text-[var(--text-muted)]">
                  Sube evidencias o pega URLs externas.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setGalleryProyectoId(null)}
                aria-label="Cerrar galería"
                className="rounded-md border border-[var(--border)] bg-[var(--bg)] p-1.5 text-[var(--text-muted)] transition-colors hover:text-[var(--text-primary)]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <FeedbackBanner
              type={imgFeedback?.type}
              message={imgFeedback?.message}
              onClose={() => setImgFeedback(null)}
            />

            <form
              onSubmit={handleAddImage}
              className="mt-4 space-y-3 rounded-md border border-[var(--border)] bg-[var(--surface-subtle)]/50 p-4"
            >
              <FileUploadField
                label="Imagen"
                required
                value={imgForm.url}
                onChange={(url) => setImgForm((p) => ({ ...p, url }))}
                token={token}
                carpeta="proyecto"
              />

              <div className="grid gap-3 sm:grid-cols-3">
                <div className="sm:col-span-2">
                  <FormField label="Caption / Pie de imagen">
                    <input
                      type="text"
                      maxLength={300}
                      value={imgForm.caption}
                      onChange={(e) => setImgForm((p) => ({ ...p, caption: e.target.value }))}
                      className={inputClass}
                    />
                  </FormField>
                </div>
                <FormField label="Orden">
                  <input
                    type="number"
                    min={0}
                    max={9999}
                    value={imgForm.orden}
                    onChange={(e) => setImgForm((p) => ({ ...p, orden: e.target.value }))}
                    className={inputClass}
                  />
                </FormField>
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={imgSaving || !imgForm.url}
                  className={`${adminPrimaryBtnClass} text-xs`}
                >
                  {imgSaving ? 'Agregando...' : 'Agregar imagen'}
                </button>
              </div>
            </form>

            <div className="mt-5 space-y-3">
              {galleryProyecto.imagenes?.length === 0 ? (
                <p className="text-center font-mono text-xs text-[var(--text-muted)]">
                  Este proyecto aún no tiene imágenes en su galería.
                </p>
              ) : (
                galleryProyecto.imagenes.map((img) => (
                  <div
                    key={img.id}
                    className="flex items-center justify-between gap-3 rounded-md border border-[var(--border)] bg-[var(--bg)] p-3"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <img
                        src={img.url}
                        alt={img.caption || ''}
                        className="h-14 w-20 shrink-0 rounded object-cover"
                      />
                      <div className="min-w-0">
                        <p className="truncate text-xs text-[var(--text-primary)]">
                          {img.caption || 'Sin descripción'}
                        </p>
                        <div className="mt-1 flex items-center gap-2 font-mono text-[11px] text-[var(--text-muted)]">
                          <span>Orden:</span>
                          <input
                            type="number"
                            min={0}
                            max={9999}
                            defaultValue={img.orden ?? 0}
                            onBlur={(e) => handleUpdateImageOrder(img, e.target.value)}
                            className="w-16 rounded border border-[var(--border)] bg-[var(--surface)] px-2 py-0.5 text-xs text-[var(--text-primary)]"
                          />
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      aria-label="Eliminar imagen"
                      onClick={() => setImgToDelete(img)}
                      className="rounded-md border border-[var(--border)] bg-[var(--surface)] p-2 text-[var(--text-muted)] transition-colors hover:border-[var(--danger)] hover:text-[var(--danger)]"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      <ConfirmDeleteModal
        open={Boolean(toDelete)}
        title="Eliminar proyecto"
        description={`¿Seguro que deseas eliminar "${toDelete?.titulo}"? Se eliminarán también sus imágenes asociadas.`}
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setToDelete(null)}
      />

      <ConfirmDeleteModal
        open={Boolean(imgToDelete)}
        title="Eliminar imagen"
        description="¿Seguro que deseas eliminar esta imagen del proyecto?"
        loading={deleting}
        onConfirm={handleDeleteImage}
        onCancel={() => setImgToDelete(null)}
      />
    </div>
  );
}
