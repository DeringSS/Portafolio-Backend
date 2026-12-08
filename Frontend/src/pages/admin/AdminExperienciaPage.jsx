import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import {
  createExperiencia,
  deleteExperiencia,
  getExperiencias,
  getTecnologias,
  updateExperiencia,
} from '../../lib/api.js';
import { formatRangoFechas, TIPO_EXPERIENCIA_LABELS } from '../../lib/format.js';
import {
  adminPrimaryBtnClass,
  ConfirmDeleteModal,
  FeedbackBanner,
  FormField,
  inputClass,
  selectClass,
  textareaClass,
} from '../../components/admin/AdminUi.jsx';
import { Badge } from '../../components/ui/Badge.jsx';
import {
  EmptyState,
  ErrorState,
  LoadingState,
  PageHeader,
} from '../../components/ui/StateViews.jsx';

const EMPTY_FORM = {
  empresa_o_proyecto: '',
  rol: '',
  tipo: 'freelance',
  fecha_inicio: '',
  fecha_fin: '',
  orden: '0',
  descripcion: '',
  logros: '',
  tecnologia_ids: [],
};

export default function AdminExperienciaPage() {
  const { token } = useAuth();
  const [items, setItems] = useState([]);
  const [tecnologias, setTecnologias] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadAll = useCallback(async (signal) => {
    setLoading(true);
    setError(null);
    try {
      const [expData, tecData] = await Promise.all([
        getExperiencias(undefined, signal),
        getTecnologias(undefined, signal),
      ]);
      setItems(Array.isArray(expData) ? expData : []);
      setTecnologias(Array.isArray(tecData) ? tecData : []);
    } catch (err) {
      if (err.name !== 'AbortError') setError(err.message);
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    loadAll(controller.signal);
    return () => controller.abort();
  }, [loadAll]);

  const resetForm = () => {
    setForm(EMPTY_FORM);
    setEditingId(null);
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
        empresa_o_proyecto: form.empresa_o_proyecto.trim(),
        rol: form.rol.trim(),
        tipo: form.tipo,
        fecha_inicio: form.fecha_inicio,
        fecha_fin: form.fecha_fin || null,
        orden: form.orden === '' ? 0 : Number(form.orden),
        descripcion: form.descripcion || null,
        logros: form.logros || null,
        tecnologia_ids: form.tecnologia_ids,
      };
      if (editingId) {
        await updateExperiencia(token, editingId, payload);
        setFeedback({ type: 'success', message: 'Experiencia actualizada.' });
      } else {
        await createExperiencia(token, payload);
        setFeedback({ type: 'success', message: 'Experiencia creada.' });
      }
      resetForm();
      await loadAll();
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
      await deleteExperiencia(token, toDelete.id);
      if (editingId === toDelete.id) resetForm();
      setToDelete(null);
      setFeedback({ type: 'success', message: 'Experiencia eliminada.' });
      await loadAll();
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
        eyebrow="Trayectoria"
        title="Experiencia"
        subtitle="Gestiona tu historial laboral, freelance y personal junto con su stack."
      />

      <div className="space-y-8">
        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-lg border border-[var(--border)] bg-[var(--surface)] p-6"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold tracking-[-0.02em] text-[var(--text-primary)]">
              {editingId ? 'Editar experiencia' : 'Nueva experiencia'}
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
            <FormField label="Empresa o proyecto" required>
              <input
                type="text"
                required
                maxLength={200}
                value={form.empresa_o_proyecto}
                onChange={(e) => setForm((p) => ({ ...p, empresa_o_proyecto: e.target.value }))}
                className={inputClass}
              />
            </FormField>

            <FormField label="Rol" required>
              <input
                type="text"
                required
                maxLength={150}
                value={form.rol}
                onChange={(e) => setForm((p) => ({ ...p, rol: e.target.value }))}
                className={inputClass}
              />
            </FormField>

            <FormField label="Tipo" required>
              <select
                value={form.tipo}
                onChange={(e) => setForm((p) => ({ ...p, tipo: e.target.value }))}
                className={selectClass}
              >
                <option value="laboral">Laboral</option>
                <option value="freelance">Freelance</option>
                <option value="personal">Proyecto personal</option>
              </select>
            </FormField>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <FormField label="Fecha inicio" required>
              <input
                type="date"
                required
                value={form.fecha_inicio}
                onChange={(e) => setForm((p) => ({ ...p, fecha_inicio: e.target.value }))}
                className={inputClass}
              />
            </FormField>

            <FormField label="Fecha fin" hint="Vacío si es actual">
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
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label="Descripción">
              <textarea
                rows={4}
                value={form.descripcion}
                onChange={(e) => setForm((p) => ({ ...p, descripcion: e.target.value }))}
                className={textareaClass}
              />
            </FormField>

            <FormField label="Logros">
              <textarea
                rows={4}
                value={form.logros}
                onChange={(e) => setForm((p) => ({ ...p, logros: e.target.value }))}
                className={textareaClass}
              />
            </FormField>
          </div>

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

          <div className="flex justify-end">
            <button type="submit" disabled={saving} className={adminPrimaryBtnClass}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>
                {saving
                  ? 'Guardando...'
                  : editingId
                  ? 'Guardar cambios'
                  : 'Agregar experiencia'}
              </span>
            </button>
          </div>
        </form>

        {loading ? (
          <LoadingState label="Cargando experiencias..." />
        ) : error ? (
          <ErrorState message={error} onRetry={() => loadAll()} />
        ) : items.length === 0 ? (
          <EmptyState title="Sin experiencias" description="Agrega la primera arriba." />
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
                      {TIPO_EXPERIENCIA_LABELS[item.tipo] || item.tipo}
                    </Badge>
                    <span className="font-mono text-xs text-[var(--text-muted)]">
                      {formatRangoFechas(item.fecha_inicio, item.fecha_fin)}
                    </span>
                  </div>
                  <p className="mt-1.5 text-sm font-medium text-[var(--text-primary)]">
                    {item.rol} —{' '}
                    <span className="text-[var(--accent-text)]">{item.empresa_o_proyecto}</span>
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    aria-label={`Editar ${item.rol}`}
                    onClick={() => {
                      setEditingId(item.id);
                      setForm({
                        empresa_o_proyecto: item.empresa_o_proyecto,
                        rol: item.rol,
                        tipo: item.tipo,
                        fecha_inicio: item.fecha_inicio,
                        fecha_fin: item.fecha_fin || '',
                        orden: item.orden ?? 0,
                        descripcion: item.descripcion || '',
                        logros: item.logros || '',
                        tecnologia_ids: (item.tecnologias || []).map((t) => t.id),
                      });
                      setFeedback(null);
                    }}
                    className="rounded-md border border-[var(--border)] bg-[var(--bg)] p-2 text-[var(--text-secondary)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent-text)]"
                  >
                    <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    aria-label={`Eliminar ${item.rol}`}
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
        title="Eliminar experiencia"
        description={`¿Seguro que deseas eliminar "${toDelete?.rol} (${toDelete?.empresa_o_proyecto})"?`}
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setToDelete(null)}
      />
    </div>
  );
}
