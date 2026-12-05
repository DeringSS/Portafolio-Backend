import { useCallback, useEffect, useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import {
  createHabilidad,
  deleteHabilidad,
  getHabilidades,
  updateHabilidad,
} from '../../lib/api.js';
import {
  CATEGORIA_LABELS,
  CATEGORIA_ORDER,
  TIPO_TECNOLOGIA_LABELS,
  TIPO_TECNOLOGIA_ORDER,
} from '../../lib/format.js';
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
  nombre: '',
  categoria: 'ciberseguridad',
  tipo: 'herramienta',
  nivel: '4',
  anos_uso: '1',
  orden: '0',
  icono_url: '',
};

export default function AdminHabilidadesPage() {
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
      const data = await getHabilidades(undefined, signal);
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
        nombre: form.nombre.trim(),
        categoria: form.categoria,
        tipo: form.tipo,
        nivel: form.nivel === '' ? null : Number(form.nivel),
        anos_uso: form.anos_uso === '' ? null : Number(form.anos_uso),
        orden: form.orden === '' ? 0 : Number(form.orden),
        icono_url: form.icono_url || null,
      };
      if (editingId) {
        await updateHabilidad(token, editingId, payload);
        setFeedback({ type: 'success', message: 'Habilidad actualizada.' });
      } else {
        await createHabilidad(token, payload);
        setFeedback({ type: 'success', message: 'Habilidad creada.' });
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
      await deleteHabilidad(token, toDelete.id);
      if (editingId === toDelete.id) resetForm();
      setToDelete(null);
      setFeedback({ type: 'success', message: 'Habilidad eliminada.' });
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
        eyebrow="Competencias"
        title="Habilidades"
        subtitle="Administra tus habilidades por categoría, nivel de dominio y años de uso."
      />

      <div className="space-y-8">
        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-xl border border-[#242424] bg-[#171717] p-6"
        >
          <div className="flex items-center justify-between">
            <h2 className="font-[family-name:var(--font-display)] text-lg font-semibold text-[#E6B766]">
              {editingId ? 'Editar habilidad' : 'Nueva habilidad'}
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

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
            <div className="lg:col-span-2">
              <FormField label="Nombre" required>
                <input
                  type="text"
                  required
                  maxLength={100}
                  value={form.nombre}
                  onChange={(e) => setForm((p) => ({ ...p, nombre: e.target.value }))}
                  placeholder="Ej. Pentesting Web OWASP"
                  className={inputClass}
                />
              </FormField>
            </div>

            <FormField label="Área" required>
              <select
                value={form.categoria}
                onChange={(e) => setForm((p) => ({ ...p, categoria: e.target.value }))}
                className={selectClass}
              >
                {CATEGORIA_ORDER.map((cat) => (
                  <option key={cat} value={cat}>
                    {CATEGORIA_LABELS[cat]}
                  </option>
                ))}
              </select>
            </FormField>

            <FormField label="Tipo" required>
              <select
                value={form.tipo}
                onChange={(e) => setForm((p) => ({ ...p, tipo: e.target.value }))}
                className={selectClass}
              >
                {TIPO_TECNOLOGIA_ORDER.map((t) => (
                  <option key={t} value={t}>
                    {TIPO_TECNOLOGIA_LABELS[t]}
                  </option>
                ))}
              </select>
            </FormField>

            <FormField label="Nivel (1-5)">
              <input
                type="number"
                min={1}
                max={5}
                value={form.nivel}
                onChange={(e) => setForm((p) => ({ ...p, nivel: e.target.value }))}
                className={inputClass}
              />
            </FormField>

            <FormField label="Años de uso">
              <input
                type="number"
                min={0}
                max={60}
                value={form.anos_uso}
                onChange={(e) => setForm((p) => ({ ...p, anos_uso: e.target.value }))}
                className={inputClass}
              />
            </FormField>
          </div>

          <div className="grid gap-4 sm:grid-cols-4">
            <div className="sm:col-span-3">
              <FileUploadField
                label="Ícono (URL o subir imagen)"
                value={form.icono_url}
                onChange={(url) => setForm((p) => ({ ...p, icono_url: url }))}
                token={token}
                carpeta="habilidad"
              />
            </div>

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
                  : 'Agregar habilidad'}
              </span>
            </button>
          </div>
        </form>

        {loading ? (
          <LoadingState label="Cargando habilidades..." />
        ) : error ? (
          <ErrorState message={error} onRetry={() => loadItems()} />
        ) : items.length === 0 ? (
          <EmptyState title="Sin habilidades" description="Agrega la primera habilidad arriba." />
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-[#242424] bg-[#171717] p-4"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-[#F3F0EA]">{item.nombre}</p>
                  <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs">
                    <span className="text-[#E6B766]">
                      {CATEGORIA_LABELS[item.categoria] || item.categoria}
                      {item.nivel ? ` · Nivel ${item.nivel}/5` : ''}
                      {item.anos_uso !== null && item.anos_uso !== undefined
                        ? ` · ${item.anos_uso} años`
                        : ''}
                    </span>
                    {item.tipo && (
                      <span className="rounded border border-[#2C2C2C] bg-[#131313] px-1.5 py-0.5 text-[11px] text-[#B5AFA4]">
                        {TIPO_TECNOLOGIA_LABELS[item.tipo] || item.tipo}
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-1.5">
                  <button
                    type="button"
                    aria-label={`Editar ${item.nombre}`}
                    onClick={() => {
                      setEditingId(item.id);
                      setForm({
                        nombre: item.nombre,
                        categoria: item.categoria,
                        tipo: item.tipo || 'herramienta',
                        nivel: item.nivel ?? '',
                        anos_uso: item.anos_uso ?? '',
                        orden: item.orden ?? 0,
                        icono_url: item.icono_url || '',
                      });
                      setFeedback(null);
                    }}
                    className="rounded-md border border-[#2A2A2A] p-2 text-[#B5AFA4] hover:border-[#E6B766] hover:text-[#E6B766]"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    aria-label={`Eliminar ${item.nombre}`}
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
        title="Eliminar habilidad"
        description={`¿Seguro que deseas eliminar "${toDelete?.nombre}"?`}
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setToDelete(null)}
      />
    </div>
  );
}
