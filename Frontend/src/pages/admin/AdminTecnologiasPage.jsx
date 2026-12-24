import { useCallback, useEffect, useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../context/AuthContext.jsx';
import {
  createTecnologia,
  deleteTecnologia,
  getTecnologias,
  updateTecnologia,
} from '../../lib/api.js';
import { CATEGORIA_ORDER, TIPO_TECNOLOGIA_ORDER } from '../../lib/format.js';
import {
  ConfirmDeleteModal,
  FeedbackBanner,
  FileUploadField,
} from '../../components/admin/AdminUi.jsx';
import { Badge } from '../../components/ui/Badge.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { Card } from '../../components/ui/Card.jsx';
import { FormField, Input, Select } from '../../components/ui/FormControls.jsx';
import {
  EmptyState,
  ErrorState,
  LoadingState,
  PageHeader,
} from '../../components/ui/StateViews.jsx';

const EMPTY_FORM = {
  nombre: '',
  categoria: 'frontend',
  tipo: 'herramienta',
  icono_url: '',
};

export default function AdminTecnologiasPage() {
  const { t } = useTranslation();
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
        setFeedback({ type: 'success', message: t('admin.technologies.updated') });
      } else {
        await createTecnologia(token, payload);
        setFeedback({ type: 'success', message: t('admin.technologies.created') });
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
      setFeedback({ type: 'success', message: t('admin.technologies.deleted') });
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
        eyebrow={t('admin.technologies.eyebrow')}
        title={t('admin.technologies.title')}
        subtitle={t('admin.technologies.subtitle')}
      />

      <div className="space-y-8">
        <Card as="form" onSubmit={handleSubmit} padding="md" className="space-y-4 sm:p-6">
          <div className="flex items-center justify-between gap-2 border-b border-[var(--border)] pb-3">
            <h2 className="font-display text-base font-semibold tracking-[-0.02em] text-[var(--text-primary)]">
              {editingId ? t('admin.technologies.editItem') : t('admin.technologies.newItem')}
            </h2>
            {editingId && (
              <Button variant="ghost" size="sm" onClick={resetForm}>
                {t('admin.technologies.cancelEdit')}
              </Button>
            )}
          </div>

          <FeedbackBanner
            type={feedback?.type}
            message={feedback?.message}
            onClose={() => setFeedback(null)}
          />

          <div className="grid gap-4 sm:grid-cols-3">
            <FormField htmlFor="tec-nombre" label={t('admin.technologies.name')} required>
              <Input
                id="tec-nombre"
                type="text"
                required
                maxLength={100}
                value={form.nombre}
                onChange={(e) => setForm((p) => ({ ...p, nombre: e.target.value }))}
                placeholder={t('admin.technologies.namePlaceholder')}
              />
            </FormField>

            <FormField htmlFor="tec-area" label={t('admin.technologies.area')} required>
              <Select
                id="tec-area"
                value={form.categoria}
                onChange={(e) => setForm((p) => ({ ...p, categoria: e.target.value }))}
              >
                {CATEGORIA_ORDER.map((cat) => (
                  <option key={cat} value={cat}>
                    {t(`areas.${cat}`, { defaultValue: cat })}
                  </option>
                ))}
              </Select>
            </FormField>

            <FormField htmlFor="tec-tipo" label={t('admin.technologies.type')} required>
              <Select
                id="tec-tipo"
                value={form.tipo}
                onChange={(e) => setForm((p) => ({ ...p, tipo: e.target.value }))}
              >
                {TIPO_TECNOLOGIA_ORDER.map((typeKey) => (
                  <option key={typeKey} value={typeKey}>
                    {t(`techTypes.${typeKey}`, { defaultValue: typeKey })}
                  </option>
                ))}
              </Select>
            </FormField>
          </div>

          <FileUploadField
            label={t('admin.technologies.icon')}
            value={form.icono_url}
            onChange={(url) => setForm((p) => ({ ...p, icono_url: url }))}
            token={token}
            carpeta="tecnologia"
          />

          <div className="flex justify-end border-t border-[var(--border)] pt-4">
            <Button type="submit" variant="primary" size="md" disabled={saving}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>
                {saving
                  ? t('common.saving')
                  : editingId
                  ? t('admin.technologies.saveBtn')
                  : t('admin.technologies.addBtn')}
              </span>
            </Button>
          </div>
        </Card>

        {loading ? (
          <LoadingState label={t('admin.technologies.loading')} />
        ) : error ? (
          <ErrorState message={error} onRetry={() => loadItems()} />
        ) : items.length === 0 ? (
          <EmptyState
            title={t('admin.technologies.emptyTitle')}
            description={t('admin.technologies.emptyDesc')}
          />
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((item) => (
              <Card
                key={item.id}
                padding="sm"
                className="flex items-center justify-between gap-3"
              >
                <div className="flex min-w-0 items-center gap-3">
                  {item.icono_url && (
                    <img
                      src={item.icono_url}
                      alt=""
                      width={32}
                      height={32}
                      className="h-8 w-8 shrink-0 rounded-[3px] border border-[var(--border)] bg-[var(--bg)] object-contain p-1"
                    />
                  )}
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-[var(--text-primary)]">
                      {item.nombre}
                    </p>
                    <div className="mt-1 flex flex-wrap items-center gap-1.5">
                      <span className="text-xs font-medium text-[var(--accent-text)]">
                        {t(`areas.${item.categoria}`, { defaultValue: item.categoria })}
                      </span>
                      {item.tipo && (
                        <Badge variant="neutral">
                          {t(`techTypes.${item.tipo}`, { defaultValue: item.tipo })}
                        </Badge>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-1.5">
                  <Button
                    variant="secondary"
                    size="icon"
                    aria-label={`${t('common.edit')} ${item.nombre}`}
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
                  >
                    <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                  </Button>
                  <Button
                    variant="dangerOutline"
                    size="icon"
                    aria-label={`${t('common.delete')} ${item.nombre}`}
                    onClick={() => setToDelete(item)}
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>

      <ConfirmDeleteModal
        open={Boolean(toDelete)}
        title={t('admin.technologies.deleteTitle')}
        description={t('admin.technologies.deleteDesc', { name: toDelete?.nombre })}
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setToDelete(null)}
      />
    </div>
  );
}
