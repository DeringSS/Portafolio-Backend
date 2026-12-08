import { useCallback, useEffect, useState } from 'react';
import { CheckCircle, ExternalLink, Plus, Trash2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { useSite } from '../../context/SiteContext.jsx';
import { activarCv, createCv, deleteCv, getCvsAdmin } from '../../lib/api.js';
import {
  adminPrimaryBtnClass,
  ConfirmDeleteModal,
  FeedbackBanner,
  FileUploadField,
  FormField,
  inputClass,
} from '../../components/admin/AdminUi.jsx';
import {
  EmptyState,
  ErrorState,
  LoadingState,
  PageHeader,
} from '../../components/ui/StateViews.jsx';

export default function AdminCvPage() {
  const { token } = useAuth();
  const { reload: reloadSite } = useSite();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [form, setForm] = useState({ archivo_url: '', version: '', activo: true });
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadItems = useCallback(
    async (signal) => {
      setLoading(true);
      setError(null);
      try {
        const data = await getCvsAdmin(token, signal);
        setItems(Array.isArray(data) ? data : []);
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
    loadItems(controller.signal);
    return () => controller.abort();
  }, [loadItems]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);
    try {
      await createCv(token, {
        archivo_url: form.archivo_url.trim(),
        version: form.version || null,
        activo: Boolean(form.activo),
      });
      setForm({ archivo_url: '', version: '', activo: true });
      setFeedback({ type: 'success', message: 'CV registrado correctamente.' });
      await Promise.all([loadItems(), reloadSite()]);
    } catch (err) {
      setFeedback({ type: 'error', message: err.message });
    } finally {
      setSaving(false);
    }
  };

  const handleActivar = async (cv) => {
    setFeedback(null);
    try {
      await activarCv(token, cv.id);
      setFeedback({ type: 'success', message: 'Versión activada y sincronizada con el perfil.' });
      await Promise.all([loadItems(), reloadSite()]);
    } catch (err) {
      setFeedback({ type: 'error', message: err.message });
    }
  };

  const handleDelete = async () => {
    if (!toDelete) return;
    setDeleting(true);
    try {
      await deleteCv(token, toDelete.id);
      setToDelete(null);
      setFeedback({ type: 'success', message: 'CV eliminado.' });
      await Promise.all([loadItems(), reloadSite()]);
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
        eyebrow="Currículum"
        title="Gestión de CV (PDF)"
        subtitle="Sube un PDF al bucket protegido y elige cuál versión está visible para descargar."
      />

      <div className="space-y-8">
        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-lg border border-[var(--border)] bg-[var(--surface)] p-6"
        >
          <FeedbackBanner
            type={feedback?.type}
            message={feedback?.message}
            onClose={() => setFeedback(null)}
          />

          <FileUploadField
            label="Archivo PDF del CV"
            required
            isPdf
            value={form.archivo_url}
            onChange={(url) => setForm((p) => ({ ...p, archivo_url: url }))}
            token={token}
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label="Etiqueta de versión">
              <input
                type="text"
                maxLength={100}
                value={form.version}
                onChange={(e) => setForm((p) => ({ ...p, version: e.target.value }))}
                placeholder="Ej. v2.0 - Ciberseguridad 2026"
                className={inputClass}
              />
            </FormField>

            <div className="flex items-end pb-2">
              <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-[var(--text-primary)]">
                <input
                  type="checkbox"
                  checked={form.activo}
                  onChange={(e) => setForm((p) => ({ ...p, activo: e.target.checked }))}
                  className="h-4 w-4 accent-[var(--accent)]"
                />
                <span>Establecer como CV activo inmediatamente</span>
              </label>
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={saving || !form.archivo_url}
              className={adminPrimaryBtnClass}
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>{saving ? 'Guardando...' : 'Registrar CV'}</span>
            </button>
          </div>
        </form>

        {loading ? (
          <LoadingState label="Cargando versiones de CV..." />
        ) : error ? (
          <ErrorState message={error} onRetry={() => loadItems()} />
        ) : items.length === 0 ? (
          <EmptyState
            title="Sin CVs registrados"
            description="Sube y registra tu primer CV en PDF usando el formulario superior."
          />
        ) : (
          <div className="space-y-3">
            {items.map((item) => (
              <div
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-[var(--border)] bg-[var(--surface)] p-4 transition-colors hover:border-[var(--border-strong)]"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    {item.activo ? (
                      <span className="rounded-md border border-[var(--success-border)] bg-[var(--success-soft)] px-2 py-0.5 font-mono text-[11px] font-medium text-[var(--success)] uppercase">
                        Activo
                      </span>
                    ) : (
                      <span className="rounded-md border border-[var(--border)] bg-[var(--bg)] px-2 py-0.5 font-mono text-[11px] text-[var(--text-muted)] uppercase">
                        Histórico
                      </span>
                    )}
                    <span className="font-mono text-xs text-[var(--text-muted)]">
                      {new Date(item.fecha_subida).toLocaleDateString('es-ES')}
                    </span>
                  </div>
                  <p className="mt-1.5 text-sm font-medium text-[var(--text-primary)]">
                    {item.version || 'Sin etiqueta de versión'}
                  </p>
                  <p className="truncate font-mono text-xs text-[var(--text-muted)]">
                    {item.archivo_url}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <a
                    href={item.archivo_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-md border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1.5 font-mono text-xs text-[var(--accent-text)] transition-colors hover:border-[var(--accent)]"
                  >
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Abrir</span>
                  </a>

                  {!item.activo && (
                    <button
                      type="button"
                      onClick={() => handleActivar(item)}
                      className="inline-flex items-center gap-1.5 rounded-md border border-[var(--accent)]/50 bg-[var(--accent-soft)] px-2.5 py-1.5 text-xs font-medium text-[var(--accent-text)] transition-colors hover:bg-[var(--cta-bg)] hover:text-[var(--cta-text)]"
                    >
                      <CheckCircle className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Activar</span>
                    </button>
                  )}

                  <button
                    type="button"
                    aria-label="Eliminar CV"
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
        title="Eliminar CV"
        description={`¿Seguro que deseas eliminar "${toDelete?.version || 'este CV'}"? Si estaba almacenado en Supabase Storage también se borrará el PDF.`}
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setToDelete(null)}
      />
    </div>
  );
}
