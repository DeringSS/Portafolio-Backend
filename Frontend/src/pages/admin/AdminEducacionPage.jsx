import { useCallback, useEffect, useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import {
  createEducacion,
  deleteEducacion,
  getEducaciones,
  updateEducacion,
} from '../../lib/api.js';
import { formatRangoFechas, TIPO_EDUCACION_LABELS } from '../../lib/format.js';
import {
  ConfirmDeleteModal,
  FeedbackBanner,
  FileUploadField,
  FormField,
  inputClass,
  selectClass,
} from '../../components/admin/AdminUi.jsx';
import {
  EmptyState,
  ErrorState,
  LoadingState,
  PageHeader,
} from '../../components/ui/StateViews.jsx';

const EMPTY_FORM = {
  tipo: 'certificacion',
  institucion: '',
  titulo: '',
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
          className="space-y-4 rounded-xl border border-[#242424] bg-[#171717] p-6"
        >
          <div className="flex items-center justify-between">
            <h2 className="font-[family-name:var(--font-display)] text-lg font-semibold text-[#E6B766]">
              {editingId ? 'Editar registro' : 'Nuevo registro'}
            </h2>
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="text-xs text-[#B5AFA4] hover:text-[#F3F0EA]"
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
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-lg bg-[#D33636] px-5 py-2 text-sm font-medium text-[#F3F0EA] transition hover:bg-[#b82b2b] disabled:opacity-60"
            >
              <Plus className="h-4 w-4" />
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
                className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#242424] bg-[#171717] p-4"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="rounded-full border border-[#E6B766]/40 bg-[#1B1712] px-2.5 py-0.5 text-[10px] text-[#E6B766] uppercase">
                      {TIPO_EDUCACION_LABELS[item.tipo] || item.tipo}
                    </span>
                    <span className="text-xs text-[#B5AFA4]">
                      {formatRangoFechas(item.fecha_inicio, item.fecha_fin)}
                    </span>
                  </div>
                  <p className="mt-1 text-sm font-medium text-[#F3F0EA]">{item.titulo}</p>
                  <p className="text-xs text-[#B5AFA4]">{item.institucion}</p>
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
                        fecha_inicio: item.fecha_inicio || '',
                        fecha_fin: item.fecha_fin || '',
                        credencial_url: item.credencial_url || '',
                        logo_url: item.logo_url || '',
                        orden: item.orden ?? 0,
                      });
                      setFeedback(null);
                    }}
                    className="rounded-md border border-[#2A2A2A] p-2 text-[#B5AFA4] hover:border-[#E6B766] hover:text-[#E6B766]"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    aria-label={`Eliminar ${item.titulo}`}
                    onClick={() => setToDelete(item)}
                    className="rounded-md border border-[#2A2A2A] p-2 text-[#B5AFA4] hover:border-[#D33636] hover:text-[#D33636]"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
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
