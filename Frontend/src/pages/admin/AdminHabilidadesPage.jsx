import { useCallback, useEffect, useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../context/AuthContext.jsx';
import {
  createHabilidad,
  deleteHabilidad,
  getHabilidades,
  updateHabilidad,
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
  nivel: '',
  anos_uso: '',
  orden: '0',
  icono_url: '',
};

export default function AdminHabilidadesPage() {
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
        setFeedback({ type: 'success', message: t('admin.skills.updated') });
      } else {
        await createHabilidad(token, payload);
        setFeedback({ type: 'success', message: t('admin.skills.created') });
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
      setFeedback({ type: 'success', message: t('admin.skills.deleted') });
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
        eyebrow={t('admin.skills.eyebrow')}
        title={t('admin.skills.title')}
        subtitle={t('admin.skills.subtitle')}
      />

      <div className="space-y-8">
        <Card as="form" onSubmit={handleSubmit} padding="md" className="space-y-4 sm:p-6">
          <div className="flex items-center justify-between gap-2 border-b border-[var(--border)] pb-3">
            <h2 className="font-display text-base font-semibold tracking-[-0.02em] text-[var(--text-primary)]">
              {editingId ? t('admin.skills.editItem') : t('admin.skills.newItem')}
            </h2>
            {editingId && (
              <Button variant="ghost" size="sm" onClick={resetForm}>
                {t('admin.skills.cancelEdit')}
              </Button>
            )}
          </div>

          <FeedbackBanner
            type={feedback?.type}
            message={feedback?.message}
            onClose={() => setFeedback(null)}
          />

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
            <div className="lg:col-span-2">
              <FormField htmlFor="skill-name" label={t('admin.skills.name')} required>
                <Input
                  id="skill-name"
                  type="text"
                  required
                  maxLength={100}
                  value={form.nombre}
                  onChange={(e) => setForm((p) => ({ ...p, nombre: e.target.value }))}
                  placeholder={t('admin.skills.namePlaceholder')}
                />
              </FormField>
            </div>

            <FormField htmlFor="skill-area" label={t('admin.skills.area')} required>
              <Select
                id="skill-area"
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

            <FormField htmlFor="skill-type" label={t('admin.skills.type')} required>
              <Select
                id="skill-type"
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

            <FormField htmlFor="skill-level" label={t('admin.skills.level')}>
              <Input
                id="skill-level"
                type="number"
                min={1}
                max={5}
                value={form.nivel}
                onChange={(e) => setForm((p) => ({ ...p, nivel: e.target.value }))}
              />
            </FormField>

            <FormField htmlFor="skill-years" label={t('admin.skills.years')}>
              <Input
                id="skill-years"
                type="number"
                min={0}
                max={60}
                value={form.anos_uso}
                onChange={(e) => setForm((p) => ({ ...p, anos_uso: e.target.value }))}
              />
            </FormField>
          </div>

          <div className="grid gap-4 sm:grid-cols-4">
            <div className="sm:col-span-3">
              <FileUploadField
                label={t('admin.skills.icon')}
                value={form.icono_url}
                onChange={(url) => setForm((p) => ({ ...p, icono_url: url }))}
                token={token}
                carpeta="habilidad"
              />
            </div>

            <FormField htmlFor="skill-order" label={t('admin.skills.order')}>
              <Input
                id="skill-order"
                type="number"
                min={0}
                max={9999}
                value={form.orden}
                onChange={(e) => setForm((p) => ({ ...p, orden: e.target.value }))}
              />
            </FormField>
          </div>

          <div className="flex justify-end border-t border-[var(--border)] pt-4">
            <Button type="submit" variant="primary" size="md" disabled={saving}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>
                {saving
                  ? t('common.saving')
                  : editingId
                  ? t('admin.skills.saveBtn')
                  : t('admin.skills.addBtn')}
              </span>
            </Button>
          </div>
        </Card>

        {loading ? (
          <LoadingState label={t('admin.skills.loading')} />
        ) : error ? (
          <ErrorState message={error} onRetry={() => loadItems()} />
        ) : items.length === 0 ? (
          <EmptyState
            title={t('admin.skills.emptyTitle')}
            description={t('admin.skills.emptyDesc')}
          />
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((item) => (
              <Card
                key={item.id}
                padding="sm"
                className="flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-[var(--text-primary)]">
                    {item.nombre}
                  </p>
                  <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-xs">
                    <span className="font-medium text-[var(--accent-text)]">
                      {t(`areas.${item.categoria}`, { defaultValue: item.categoria })}
                    </span>
                    <span className="font-mono text-[var(--text-muted)] tabular-nums">
                      {item.nivel ? `· ${item.nivel}/5` : ''}
                      {item.anos_uso !== null && item.anos_uso !== undefined
                        ? ` · ${item.anos_uso} ${t('admin.skills.yearsSuffix')}`
                        : ''}
                    </span>
                    {item.tipo && (
                      <Badge variant="neutral">
                        {t(`techTypes.${item.tipo}`, { defaultValue: item.tipo })}
                      </Badge>
                    )}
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
                        nivel: item.nivel ?? '',
                        anos_uso: item.anos_uso ?? '',
                        orden: item.orden ?? 0,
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
        title={t('admin.skills.deleteTitle')}
        description={t('admin.skills.deleteDesc', { name: toDelete?.nombre })}
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setToDelete(null)}
      />
    </div>
  );
}
