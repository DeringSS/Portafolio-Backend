import { useCallback, useEffect, useState } from 'react';
import { Check, Mail, MailOpen, Reply, Trash2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../context/AuthContext.jsx';
import {
  deleteMensajeAdmin,
  getMensajesAdmin,
  updateMensajeAdmin,
} from '../../lib/api.js';
import { ConfirmDeleteModal, FeedbackBanner } from '../../components/admin/AdminUi.jsx';
import { Badge } from '../../components/ui/Badge.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { Card } from '../../components/ui/Card.jsx';
import { FilterButton } from '../../components/ui/FilterButton.jsx';
import {
  EmptyState,
  ErrorState,
  LoadingState,
  PageHeader,
} from '../../components/ui/StateViews.jsx';

export default function AdminMensajesPage() {
  const { t, i18n } = useTranslation();
  const locale = i18n.language?.slice(0, 2).toLowerCase() === 'en' ? 'en-US' : 'es-ES';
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
      setFeedback({ type: 'success', message: t('admin.messages.deleted') });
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
        eyebrow={t('admin.messages.eyebrow')}
        title={t('admin.messages.title')}
        subtitle={t('admin.messages.subtitle')}
      />

      <div className="space-y-6">
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'todos', label: t('admin.messages.filterAll') },
            { id: 'no_leidos', label: t('admin.messages.filterUnread') },
            { id: 'leidos', label: t('admin.messages.filterRead') },
          ].map((f) => (
            <FilterButton
              key={f.id}
              active={filtro === f.id}
              onClick={() => {
                setSelectedId(null);
                setFiltro(f.id);
              }}
            >
              {f.label}
            </FilterButton>
          ))}
        </div>

        <FeedbackBanner
          type={feedback?.type}
          message={feedback?.message}
          onClose={() => setFeedback(null)}
        />

        {loading ? (
          <LoadingState label={t('admin.messages.loading')} />
        ) : error ? (
          <ErrorState message={error} onRetry={() => loadMensajes()} />
        ) : items.length === 0 ? (
          <EmptyState
            title={t('admin.messages.emptyTitle')}
            description={t('admin.messages.emptyDesc')}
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
                    aria-pressed={isSelected}
                    onClick={() => setSelectedId(msg.id)}
                    className={`w-full rounded-[4px] border p-4 text-left transition-colors ${
                      isSelected
                        ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                        : 'border-[var(--border)] bg-[var(--surface)] hover:border-[var(--border-strong)] hover:bg-[var(--surface-elevated)]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-sm font-semibold text-[var(--text-primary)]">
                        {msg.nombre}
                      </span>
                      {!msg.leido && (
                        <span
                          className="h-2 w-2 shrink-0 rounded-full bg-[var(--accent)]"
                          title={t('admin.messages.unread')}
                          aria-label={t('admin.messages.unread')}
                        />
                      )}
                    </div>
                    <p className="mt-0.5 truncate font-mono text-xs text-[var(--accent-text)]">
                      {msg.email}
                    </p>
                    <p className="mt-1.5 line-clamp-2 text-xs text-[var(--text-secondary)]">
                      {msg.mensaje}
                    </p>
                    <div className="mt-2.5 flex items-center justify-between gap-2">
                      <span className="font-mono text-[11px] text-[var(--text-muted)]">
                        {new Date(msg.fecha_envio).toLocaleDateString(locale)}
                      </span>
                      {msg.respondido && (
                        <Badge variant="success">{t('admin.messages.replied')}</Badge>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>

            {selected && (
              <Card padding="md" className="lg:col-span-3">
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--border)] pb-4">
                  <div>
                    <h2 className="font-display text-lg font-semibold tracking-[-0.02em] text-[var(--text-primary)]">
                      {selected.nombre}
                    </h2>
                    <a
                      href={`mailto:${selected.email}`}
                      className="mt-1 inline-flex items-center gap-1.5 font-mono text-xs text-[var(--accent-text)] hover:underline"
                    >
                      <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{selected.email}</span>
                    </a>
                    <p className="mt-1 text-xs text-[var(--text-muted)]">
                      {t('admin.messages.receivedAt', {
                        date: new Date(selected.fecha_envio).toLocaleString(locale),
                      })}
                    </p>
                  </div>

                  <Button
                    variant="dangerOutline"
                    size="icon"
                    aria-label={t('admin.messages.deleteTitle')}
                    onClick={() => setToDelete(selected)}
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </Button>
                </div>

                <div className="my-6 whitespace-pre-line rounded-[4px] border border-[var(--border)] bg-[var(--bg)] p-5 text-sm leading-relaxed text-[var(--text-primary)]">
                  {selected.mensaje}
                </div>

                <div className="flex flex-wrap gap-3">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => toggleEstado(selected, { leido: !selected.leido })}
                  >
                    <MailOpen className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>
                      {selected.leido
                        ? t('admin.messages.markUnread')
                        : t('admin.messages.markRead')}
                    </span>
                  </Button>

                  <Button
                    variant={selected.respondido ? 'secondary' : 'primary'}
                    size="sm"
                    onClick={() =>
                      toggleEstado(selected, {
                        respondido: !selected.respondido,
                        ...(selected.leido ? {} : { leido: true }),
                      })
                    }
                  >
                    {selected.respondido ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-[var(--success)]" aria-hidden="true" />
                        <span>{t('admin.messages.replied')}</span>
                      </>
                    ) : (
                      <>
                        <Reply className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{t('admin.messages.markReplied')}</span>
                      </>
                    )}
                  </Button>
                </div>
              </Card>
            )}
          </div>
        )}
      </div>

      <ConfirmDeleteModal
        open={Boolean(toDelete)}
        title={t('admin.messages.deleteTitle')}
        description={t('admin.messages.deleteDesc', { name: toDelete?.nombre })}
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setToDelete(null)}
      />
    </div>
  );
}
