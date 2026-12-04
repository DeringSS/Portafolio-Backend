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
              className={`rounded-full px-4 py-1.5 text-xs font-medium transition ${
                filtro === f.id
                  ? 'bg-[#D33636] text-[#F3F0EA]'
                  : 'border border-[#2A2A2A] bg-[#171717] text-[#B5AFA4] hover:border-[#E6B766]/50'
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
          <EmptyState
            title="Bandeja vacía"
            description="No hay mensajes en esta categoría."
          />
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
                    className={`w-full rounded-xl border p-4 text-left transition ${
                      isSelected
                        ? 'border-[#E6B766] bg-[#1D1B17]'
                        : 'border-[#242424] bg-[#171717] hover:border-[#3A3A3A]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-sm font-medium text-[#F3F0EA]">
                        {msg.nombre}
                      </span>
                      {!msg.leido && (
                        <span className="h-2 w-2 shrink-0 rounded-full bg-[#D33636]" title="No leído" />
                      )}
                    </div>
                    <p className="truncate text-xs text-[#E6B766]">{msg.email}</p>
                    <p className="mt-1 line-clamp-2 text-xs text-[#B5AFA4]">{msg.mensaje}</p>
                    <div className="mt-2 flex items-center justify-between text-[11px] text-[#8E887E]">
                      <span>{new Date(msg.fecha_envio).toLocaleDateString('es-ES')}</span>
                      {msg.respondido && <span className="text-emerald-400">Respondido</span>}
                    </div>
                  </button>
                );
              })}
            </div>

            {selected && (
              <div className="rounded-xl border border-[#242424] bg-[#171717] p-6 lg:col-span-3">
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#242424] pb-4">
                  <div>
                    <h2 className="font-[family-name:var(--font-display)] text-xl font-semibold text-[#F3F0EA]">
                      {selected.nombre}
                    </h2>
                    <a
                      href={`mailto:${selected.email}`}
                      className="mt-1 inline-flex items-center gap-1.5 text-sm text-[#E6B766] hover:underline"
                    >
                      <Mail className="h-3.5 w-3.5" />
                      <span>{selected.email}</span>
                    </a>
                    <p className="mt-1 text-xs text-[#8E887E]">
                      Recibido el {new Date(selected.fecha_envio).toLocaleString('es-ES')}
                    </p>
                  </div>

                  <button
                    type="button"
                    aria-label="Eliminar mensaje"
                    onClick={() => setToDelete(selected)}
                    className="rounded-md border border-[#2A2A2A] p-2 text-[#B5AFA4] hover:border-[#D33636] hover:text-[#D33636]"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                <div className="my-6 whitespace-pre-line rounded-lg border border-[#222222] bg-[#131313] p-5 text-sm leading-relaxed text-[#E2DDD4]">
                  {selected.mensaje}
                </div>

                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => toggleEstado(selected, { leido: !selected.leido })}
                    className="inline-flex items-center gap-2 rounded-lg border border-[#2C2C2C] bg-[#131313] px-4 py-2 text-xs font-medium text-[#F3F0EA] transition hover:border-[#E6B766]"
                  >
                    <MailOpen className="h-3.5 w-3.5 text-[#E6B766]" />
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
                    className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-medium transition ${
                      selected.respondido
                        ? 'border border-emerald-500/40 bg-emerald-950/30 text-emerald-300'
                        : 'bg-[#D33636] text-[#F3F0EA] hover:bg-[#b82b2b]'
                    }`}
                  >
                    {selected.respondido ? (
                      <>
                        <Check className="h-3.5 w-3.5" />
                        <span>Respondido</span>
                      </>
                    ) : (
                      <>
                        <Reply className="h-3.5 w-3.5" />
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
