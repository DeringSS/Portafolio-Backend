import { useCallback, useEffect, useState } from 'react';
import { CheckCircle, ExternalLink, Plus, Trash2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../context/AuthContext.jsx';
import { useSite } from '../../context/SiteContext.jsx';
import { activarCv, createCv, deleteCv, getCvsAdmin } from '../../lib/api.js';
import {
  ConfirmDeleteModal,
  FeedbackBanner,
  FileUploadField,
} from '../../components/admin/AdminUi.jsx';
import { Badge } from '../../components/ui/Badge.jsx';
import { Button, ButtonLink } from '../../components/ui/Button.jsx';
import { Card } from '../../components/ui/Card.jsx';
import { DataList, DataRow } from '../../components/ui/DataTable.jsx';
import { FormField, Input } from '../../components/ui/FormControls.jsx';
import {
  EmptyState,
  ErrorState,
  LoadingState,
  PageHeader,
} from '../../components/ui/StateViews.jsx';

export default function AdminCvPage() {
  const { t, i18n } = useTranslation();
  const locale = i18n.language?.slice(0, 2).toLowerCase() === 'en' ? 'en-US' : 'es-ES';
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
      setFeedback({ type: 'success', message: t('admin.cv.created') });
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
      setFeedback({ type: 'success', message: t('admin.cv.activated') });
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
      setFeedback({ type: 'success', message: t('admin.cv.deleted') });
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
        eyebrow={t('admin.cv.eyebrow')}
        title={t('admin.cv.title')}
        subtitle={t('admin.cv.subtitle')}
      />

      <div className="space-y-8">
        <Card as="form" onSubmit={handleSubmit} padding="md" className="space-y-4 sm:p-6">
          <FeedbackBanner
            type={feedback?.type}
            message={feedback?.message}
            onClose={() => setFeedback(null)}
          />

          <FileUploadField
            label={t('admin.cv.pdfField')}
            required
            isPdf
            value={form.archivo_url}
            onChange={(url) => setForm((p) => ({ ...p, archivo_url: url }))}
            token={token}
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <FormField htmlFor="cv-version" label={t('admin.cv.version')}>
              <Input
                id="cv-version"
                type="text"
                maxLength={100}
                value={form.version}
                onChange={(e) => setForm((p) => ({ ...p, version: e.target.value }))}
                placeholder={t('admin.cv.versionPlaceholder')}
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
                <span>{t('admin.cv.setActive')}</span>
              </label>
            </div>
          </div>

          <div className="flex justify-end border-t border-[var(--border)] pt-4">
            <Button
              type="submit"
              variant="primary"
              size="md"
              disabled={saving || !form.archivo_url}
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>{saving ? t('common.saving') : t('admin.cv.registerBtn')}</span>
            </Button>
          </div>
        </Card>

        {loading ? (
          <LoadingState label={t('admin.cv.loading')} />
        ) : error ? (
          <ErrorState message={error} onRetry={() => loadItems()} />
        ) : items.length === 0 ? (
          <EmptyState title={t('admin.cv.emptyTitle')} description={t('admin.cv.emptyDesc')} />
        ) : (
          <DataList>
            {items.map((item) => (
              <DataRow key={item.id}>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant={item.activo ? 'success' : 'neutral'}>
                      {item.activo ? t('admin.cv.activeBadge') : t('admin.cv.historyBadge')}
                    </Badge>
                    <span className="font-mono text-xs text-[var(--text-muted)]">
                      {new Date(item.fecha_subida).toLocaleDateString(locale)}
                    </span>
                  </div>
                  <p className="mt-1.5 text-sm font-semibold text-[var(--text-primary)]">
                    {item.version || t('admin.cv.noVersion')}
                  </p>
                  <p className="truncate font-mono text-xs text-[var(--text-muted)]">
                    {item.archivo_url}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <ButtonLink href={item.archivo_url} external variant="secondary" size="sm">
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{t('admin.cv.open')}</span>
                  </ButtonLink>

                  {!item.activo && (
                    <Button variant="primary" size="sm" onClick={() => handleActivar(item)}>
                      <CheckCircle className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{t('admin.cv.activate')}</span>
                    </Button>
                  )}

                  <Button
                    variant="dangerOutline"
                    size="icon"
                    aria-label={t('admin.cv.deleteTitle')}
                    onClick={() => setToDelete(item)}
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </Button>
                </div>
              </DataRow>
            ))}
          </DataList>
        )}
      </div>

      <ConfirmDeleteModal
        open={Boolean(toDelete)}
        title={t('admin.cv.deleteTitle')}
        description={t('admin.cv.deleteDesc', {
          version: toDelete?.version || t('admin.cv.deleteLabel'),
        })}
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setToDelete(null)}
      />
    </div>
  );
}
