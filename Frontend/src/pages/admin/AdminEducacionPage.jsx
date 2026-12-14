import { useCallback, useEffect, useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import {
  createEducacion,
  deleteEducacion,
  getEducaciones,
  updateEducacion,
} from '../../lib/api.js';
import {
  ESTADO_EDUCACION_LABELS,
  formatRangoFechas,
  TIPO_EDUCACION_LABELS,
} from '../../lib/format.js';
import {
  adminPrimaryBtnClass,
  ConfirmDeleteModal,
  FeedbackBanner,
  FileUploadField,
  FormField,
  inputClass,
  selectClass,
} from '../../components/admin/AdminUi.jsx';
import { Badge } from '../../components/ui/Badge.jsx';
import {
  EmptyState,
  ErrorState,
  LoadingState,
  PageHeader,
} from '../../components/ui/StateViews.jsx';

const EMPTY_FORM = {
  tipo: 'educacion',
  institucion: '',
  titulo: '',
  estado: 'obtenido',
  nota_estado: '',
  fecha_inicio: '',
  fecha_fin: '',
  credencial_url: '',
  logo_url: '',
  orden: '0',
};

export default function AdminEducacionPage() {
  const { token } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadItems = useCallback(async (signal) => {
    setLoading(true);
    setError(null);
    try {
      const data = await getEducaciones(undefined, signal);
      setItems(Array.isArray(data) ? data : []);
    } catch (err) {
      if (err.name !== 'AbortError') setError(err.message);
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    loadItems(controller.signal);
    return () => controller.abort();
  }, [loadItems]);

  const resetForm = () => {
    setForm(EMPTY_FORM);
    setEditingId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);
    try {
      const payload = {
        tipo: form.tipo,
        institucion: form.institucion.trim(),
        titulo: form.titulo.trim(),
        estado: form.estado,
        nota_estado: form.nota_estado || null,
        fecha_inicio: form.fecha_inicio || null,
        fecha_fin: form.fecha_fin || null,
        credencial_url: form.credencial_url || null,
        logo_url: form.logo_url || null,
        orden: form.orden === '' ? 0 : Number(form.orden),
      };
      if (editingId) {
        await updateEducacion(token, editingId, payload);
        setFeedback({ type: 'success', message: 'Registro académico actualizado.' });
      } else {
        await createEducacion(token, payload);
        setFeedback({ type: 'success', message: 'Registro académico creado.' });
      }
      resetForm();
      await loadItems();
    } catch (err) {
      const detail = err.details?.map((d) => d.message).join(' · ');
      setFeedback({ type: 'error', message: detail || err.message });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!toDelete) return;
    setDeleting(true);
    setFeedback(null);
    try {
      await deleteEducacion(token, toDelete.id);
      if (editingId === toDelete.id) resetForm();
      setToDelete(null);
      setFeedback({ type: 'success', message: 'Registro eliminado.' });
      await loadItems();
    } catch (err) {
      setFeedback({ type: 'error', message: err.message });
      setToDelete(null);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div>
      <PageHeader
        eyebrow="Formación"
        title="Educación y certificaciones"
        subtitle="Gestiona títulos académicos, cursos y certificaciones verificables."
      />

      <div className="space-y-8">
        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-lg border border-[var(--border)] bg-[var(--surface)] p-6"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold tracking-[-0.02em] text-[var(--text-primary)]">
              {editingId ? 'Editar registro' : 'Nuevo registro'}
            </h2>
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="font-mono text-xs text-[var(--text-muted)] transition-colors hover:text-[var(--text-primary)]"
              >
                Cancelar edición
              </button>
            )}
          </div>

          <FeedbackBanner
            type={feedback?.type}
            message={feedback?.message}
            onClose={() => setFeedback(null)}
          />

          <div className="grid gap-4 sm:grid-cols-3">
            <FormField label="Tipo" required>
              <select
                value={form.tipo}
                onChange={(e) => setForm((p) => ({ ...p, tipo: e.target.value }))}
                className={selectClass}
              >
                <option value="certificacion">Certificación</option>
                <option value="educacion">Educación</option>
              </select>
            </FormField>

            <FormField label="Institución" required>
              <input
                type="text"
                required
                maxLength={200}
                value={form.institucion}
                onChange={(e) => setForm((p) => ({ ...p, institucion: e.target.value }))}
                className={inputClass}
              />
            </FormField>

            <FormField label="Título / Certificación" required>
              <input
                type="text"
                required
                maxLength={200}
                value={form.titulo}
                onChange={(e) => setForm((p) => ({ ...p, titulo: e.target.value }))}
                className={inputClass}
              />
            </FormField>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label="Estado académico" required>
              <select
                value={form.estado}
                onChange={(e) => setForm((p) => ({ ...p, estado: e.target.value }))}
                className={selectClass}
              >
                <option value="obtenido">Obtenido</option>
                <option value="pendiente_titulacion">Plan aprobado · título pendiente</option>
                <option value="en_curso">En curso</option>
              </select>
            </FormField>

            <FormField label="Nota de estado / graduación">
              <input
                type="text"
                maxLength={300}
                value={form.nota_estado}
                onChange={(e) => setForm((p) => ({ ...p, nota_estado: e.target.value }))}
                placeholder="Ej. Inicio: 2024 · Graduación prevista en 2027"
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

            <FormField label="URL de credencial">
              <input
                type="url"
                value={form.credencial_url}
                onChange={(e) => setForm((p) => ({ ...p, credencial_url: e.target.value }))}
                placeholder="https://..."
                className={inputClass}
              />
            </FormField>
          </div>

          <FileUploadField
            label="Logo institución (URL o subir)"
            value={form.logo_url}
            onChange={(url) => setForm((p) => ({ ...p, logo_url: url }))}
            token={token}
            carpeta="educacion"
          />

          <div className="flex justify-end">
            <button type="submit" disabled={saving} className={adminPrimaryBtnClass}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>
                {saving
                  ? 'Guardando...'
                  : editingId
                  ? 'Guardar cambios'
                  : 'Agregar registro'}
              </span>
            </button>
          </div>
        </form>

        {loading ? (
          <LoadingState label="Cargando registros..." />
        ) : error ? (
          <ErrorState message={error} onRetry={() => loadItems()} />
        ) : items.length === 0 ? (
          <EmptyState title="Sin registros" description="Agrega el primer registro arriba." />
        ) : (
          <div className="space-y-3">
            {items.map((item) => (
              <div
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-[var(--border)] bg-[var(--surface)] p-4 transition-colors hover:border-[var(--border-strong)]"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="accent">
                      {TIPO_EDUCACION_LABELS[item.tipo] || item.tipo}
                    </Badge>
                    {item.estado && (
                      <Badge variant={item.estado === 'en_curso' ? 'accent' : 'neutral'}>
                        {ESTADO_EDUCACION_LABELS[item.estado] || item.estado}
                      </Badge>
                    )}
                    <span className="font-mono text-xs text-[var(--text-muted)]">
                      {formatRangoFechas(item.fecha_inicio, item.fecha_fin)}
                    </span>
                  </div>
                  <p className="mt-1.5 text-sm font-medium text-[var(--text-primary)]">
                    {item.titulo}
                  </p>
                  <p className="text-xs text-[var(--text-secondary)]">{item.institucion}</p>
                  {item.nota_estado && (
                    <p className="mt-1 font-mono text-xs text-[var(--text-muted)]">
                      {item.nota_estado}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    aria-label={`Editar ${item.titulo}`}
                    onClick={() => {
                      setEditingId(item.id);
                      setForm({
                        tipo: item.tipo,
                        institucion: item.institucion,
                        titulo: item.titulo,
                        estado: item.estado || 'obtenido',
                        nota_estado: item.nota_estado || '',
                        fecha_inicio: item.fecha_inicio || '',
                        fecha_fin: item.fecha_fin || '',
                        credencial_url: item.credencial_url || '',
                        logo_url: item.logo_url || '',
                        orden: item.orden ?? 0,
                      });
                      setFeedback(null);
                    }}
                    className="rounded-md border border-[var(--border)] bg-[var(--bg)] p-2 text-[var(--text-secondary)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent-text)]"
                  >
                    <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    aria-label={`Eliminar ${item.titulo}`}
                    onClick={() => setToDelete(item)}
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

      <ConfirmDeleteModal
        open={Boolean(toDelete)}
        title="Eliminar registro"
        description={`¿Seguro que deseas eliminar "${toDelete?.titulo}"?`}
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setToDelete(null)}
      />
    </div>
  );
}
