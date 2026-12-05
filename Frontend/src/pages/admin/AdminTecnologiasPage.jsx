import { useCallback, useEffect, useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import {
  createTecnologia,
  deleteTecnologia,
  getTecnologias,
  updateTecnologia,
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
  icono_url: '',
};

export default function AdminTecnologiasPage() {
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
      const data = await getTecnologias(undefined, signal);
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
        icono_url: form.icono_url || null,
      };
      if (editingId) {
        await updateTecnologia(token, editingId, payload);
        setFeedback({ type: 'success', message: 'Tecnología actualizada.' });
      } else {
        await createTecnologia(token, payload);
        setFeedback({ type: 'success', message: 'Tecnología creada.' });
      }
      resetForm();
      await loadItems();
    } catch (err) {
      setFeedback({ type: 'error', message: err.message });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!toDelete) return;
    setDeleting(true);
    setFeedback(null);
    try {
      await deleteTecnologia(token, toDelete.id);
      if (editingId === toDelete.id) resetForm();
      setToDelete(null);
      setFeedback({ type: 'success', message: 'Tecnología eliminada.' });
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
        eyebrow="Catálogo"
        title="Tecnologías"
        subtitle="Herramientas, lenguajes y plataformas reutilizables en proyectos y experiencia."
      />

      <div className="space-y-8">
        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-xl border border-[#242424] bg-[#171717] p-6"
        >
          <div className="flex items-center justify-between">
            <h2 className="font-[family-name:var(--font-display)] text-lg font-semibold text-[#E6B766]">
              {editingId ? 'Editar tecnología' : 'Nueva tecnología'}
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
            <FormField label="Nombre" required>
              <input
                type="text"
                required
                maxLength={100}
                value={form.nombre}
                onChange={(e) => setForm((p) => ({ ...p, nombre: e.target.value }))}
                placeholder="Ej. Burp Suite"
                className={inputClass}
              />
            </FormField>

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

            <FormField label="Tipo de tecnología" required>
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
          </div>

          <FileUploadField
            label="Ícono (URL o subir imagen)"
            value={form.icono_url}
            onChange={(url) => setForm((p) => ({ ...p, icono_url: url }))}
            token={token}
            carpeta="tecnologia"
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
                  : 'Agregar tecnología'}
              </span>
            </button>
          </div>
        </form>

        {loading ? (
          <LoadingState label="Cargando tecnologías..." />
        ) : error ? (
          <ErrorState message={error} onRetry={() => loadItems()} />
        ) : items.length === 0 ? (
          <EmptyState title="Sin tecnologías" description="Agrega la primera tecnología arriba." />
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-[#242424] bg-[#171717] p-4"
              >
                <div className="flex min-w-0 items-center gap-3">
                  {item.icono_url && (
                    <img
                      src={item.icono_url}
                      alt=""
                      className="h-8 w-8 shrink-0 rounded-md border border-[#2A2A2A] bg-[#131313] object-contain p-1"
                    />
                  )}
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-[#F3F0EA]">{item.nombre}</p>
                    <div className="mt-1 flex flex-wrap items-center gap-1.5">
                      <span className="text-xs text-[#E6B766]">
                        {CATEGORIA_LABELS[item.categoria] || item.categoria}
                      </span>
                      {item.tipo && (
                        <span className="rounded border border-[#2C2C2C] bg-[#131313] px-1.5 py-0.5 text-[11px] text-[#B5AFA4]">
                          {TIPO_TECNOLOGIA_LABELS[item.tipo] || item.tipo}
                        </span>
                      )}
                    </div>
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
        title="Eliminar tecnología"
        description={`¿Seguro que deseas eliminar "${toDelete?.nombre}"? Se desvinculará de los proyectos y experiencias asociados.`}
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setToDelete(null)}
      />
    </div>
  );
}
