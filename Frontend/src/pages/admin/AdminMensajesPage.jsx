import { useCallback, useEffect, useState } from 'react';
import { Check, Mail, MailOpen, Reply, Trash2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import {
  deleteMensajeAdmin,
  getMensajesAdmin,
  updateMensajeAdmin,
} from '../../lib/api.js';
import { ConfirmDeleteModal, FeedbackBanner } from '../../components/admin/AdminUi.jsx';
import {
  EmptyState,
  ErrorState,
  LoadingState,
  PageHeader,
} from '../../components/ui/StateViews.jsx';

export default function AdminMensajesPage() {
  const { token } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filtro, setFiltro] = useState('todos'); // todos | no_leidos | leidos
  const [selectedId, setSelectedId] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadMensajes = useCallback(
    async (signal) => {
      setLoading(true);
      setError(null);
      try {
        const leidoParam =
          filtro === 'no_leidos' ? 'false' : filtro === 'leidos' ? 'true' : undefined;
        const data = await getMensajesAdmin(token, leidoParam, signal);
        setItems(Array.isArray(data) ? data : []);
      } catch (err) {
        if (err.name !== 'AbortError') setError(err.message);
      } finally {
        if (!signal?.aborted) setLoading(false);
      }
    },
    [token, filtro]
  );

  useEffect(() => {
    const controller = new AbortController();
    loadMensajes(controller.signal);
    return () => controller.abort();
  }, [loadMensajes]);

  const selected = items.find((m) => m.id === selectedId) || items[0] || null;

  const toggleEstado = async (msg, patch) => {
    setFeedback(null);
    try {
      const updated = await updateMensajeAdmin(token, msg.id, patch);
      setItems((prev) => prev.map((m) => (m.id === msg.id ? updated : m)));
    } catch (err) {
      setFeedback({ type: 'error', message: err.message });
    }
  };

  const handleDelete = async () => {
    if (!toDelete) return;
    setDeleting(true);
    try {
      await deleteMensajeAdmin(token, toDelete.id);
      if (selectedId === toDelete.id) setSelectedId(null);
      setToDelete(null);
      setFeedback({ type: 'success', message: 'Mensaje eliminado.' });
      await loadMensajes();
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
        eyebrow="Bandeja"
        title="Mensajes de contacto"
        subtitle="Revisa consultas recibidas, márcalas como leídas o respondidas."
      />

      <div className="space-y-6">
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'todos', label: 'Todos' },
            { id: 'no_leidos', label: 'No leídos' },
            { id: 'leidos', label: 'Leídos' },
          ].map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => {
                setSelectedId(null);
                setFiltro(f.id);
              }}
              className={`rounded-md px-3.5 py-1.5 text-xs font-medium transition-all ${
                filtro === f.id
                  ? 'cta-primary-glow border border-white/15 text-[var(--cta-text)]'
                  : 'card-elevated border border-[var(--border)] text-[var(--text-secondary)] hover:border-[var(--gold-border)] hover:text-[var(--text-primary)]'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <FeedbackBanner
          type={feedback?.type}
          message={feedback?.message}
          onClose={() => setFeedback(null)}
        />

        {loading ? (
          <LoadingState label="Cargando mensajes..." />
        ) : error ? (
          <ErrorState message={error} onRetry={() => loadMensajes()} />
        ) : items.length === 0 ? (
          <EmptyState title="Bandeja vacía" description="No hay mensajes en esta categoría." />
        ) : (
          <div className="grid gap-6 lg:grid-cols-5">
            <div className="space-y-2 lg:col-span-2">
              {items.map((msg) => {
                const isSelected = selected?.id === msg.id;
                return (
                  <button
                    key={msg.id}
                    type="button"
                    onClick={() => setSelectedId(msg.id)}
                    className={`w-full rounded-lg border p-4 text-left transition-all ${
                      isSelected
                        ? 'border-[var(--gold-border-strong)] bg-[var(--gold-soft)] shadow-[0_0_20px_-10px_var(--gold-glow)]'
                        : 'card-elevated border-[var(--border)] hover:border-[var(--gold-border)]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-sm font-medium text-[var(--text-primary)]">
                        {msg.nombre}
                      </span>
                      {!msg.leido && (
                        <span
                          className="h-2 w-2 shrink-0 rounded-full bg-[var(--gold-bright)] shadow-[0_0_8px_var(--gold-bright)]"
                          title="No leído"
                        />
                      )}
                    </div>
                    <p className="truncate font-mono text-xs text-[var(--accent-text)]">
                      {msg.email}
                    </p>
                    <p className="mt-1 line-clamp-2 text-xs text-[var(--text-secondary)]">
                      {msg.mensaje}
                    </p>
                    <div className="mt-2 flex items-center justify-between font-mono text-[11px] text-[var(--text-muted)]">
                      <span>{new Date(msg.fecha_envio).toLocaleDateString('es-ES')}</span>
                      {msg.respondido && (
                        <span className="text-[var(--success)]">Respondido</span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>

            {selected && (
              <div className="card-elevated rounded-lg border border-[var(--border)] p-6 lg:col-span-3">
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--border)] pb-4">
                  <div>
                    <h2 className="text-lg font-semibold tracking-[-0.02em] text-[var(--text-primary)]">
                      {selected.nombre}
                    </h2>
                    <a
                      href={`mailto:${selected.email}`}
                      className="mt-1 inline-flex items-center gap-1.5 font-mono text-xs text-[var(--accent-text)] hover:underline"
                    >
                      <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{selected.email}</span>
                    </a>
                    <p className="mt-1 font-mono text-xs text-[var(--text-muted)]">
                      Recibido el {new Date(selected.fecha_envio).toLocaleString('es-ES')}
                    </p>
                  </div>

                  <button
                    type="button"
                    aria-label="Eliminar mensaje"
                    onClick={() => setToDelete(selected)}
                    className="rounded-md border border-[var(--border)] bg-[var(--bg)] p-2 text-[var(--text-secondary)] transition-colors hover:border-[var(--danger)] hover:text-[var(--danger)]"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>

                <div className="my-6 whitespace-pre-line rounded-md border border-[var(--border)] bg-[var(--bg)] p-5 text-sm leading-relaxed text-[var(--text-primary)]">
                  {selected.mensaje}
                </div>

                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => toggleEstado(selected, { leido: !selected.leido })}
                    className="inline-flex items-center gap-2 rounded-md border border-[var(--border-strong)] bg-[var(--bg)] px-4 py-2 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--gold-border-strong)]"
                  >
                    <MailOpen className="h-3.5 w-3.5 text-[var(--gold-text)]" aria-hidden="true" />
                    <span>{selected.leido ? 'Marcar como no leído' : 'Marcar como leído'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      toggleEstado(selected, {
                        respondido: !selected.respondido,
                        ...(selected.leido ? {} : { leido: true }),
                      })
                    }
                    className={`inline-flex items-center gap-2 rounded-md px-4 py-2 text-xs font-medium transition-all ${
                      selected.respondido
                        ? 'border border-[var(--success-border)] bg-[var(--success-soft)] text-[var(--success)]'
                        : 'cta-primary-glow border border-white/15 text-[var(--cta-text)]'
                    }`}
                  >
                    {selected.respondido ? (
                      <>
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Respondido</span>
                      </>
                    ) : (
                      <>
                        <Reply className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Marcar como respondido</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      <ConfirmDeleteModal
        open={Boolean(toDelete)}
        title="Eliminar mensaje"
        description={`¿Seguro que deseas eliminar el mensaje de "${toDelete?.nombre}"?`}
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setToDelete(null)}
      />
    </div>
  );
}
