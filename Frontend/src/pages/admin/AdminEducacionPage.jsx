import { useCallback, useEffect, useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../context/AuthContext.jsx';
import {
  createEducacion,
  deleteEducacion,
  getEducaciones,
  updateEducacion,
} from '../../lib/api.js';
import { formatRangoFechas } from '../../lib/format.js';
import {
  ConfirmDeleteModal,
  FeedbackBanner,
  FileUploadField,
} from '../../components/admin/AdminUi.jsx';
import { Badge } from '../../components/ui/Badge.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { Card } from '../../components/ui/Card.jsx';
import { DataList, DataRow } from '../../components/ui/DataTable.jsx';
import { FormField, Input, Select } from '../../components/ui/FormControls.jsx';
import {
  EmptyState,
  ErrorState,
  LoadingState,
  PageHeader,
} from '../../components/ui/StateViews.jsx';

const EMPTY_FORM = {
  tipo: 'educacion',
  institucion: '',
  titulo: '',
  estado: 'obtenido',
  nota_estado: '',
  fecha_inicio: '',
  fecha_fin: '',
  credencial_url: '',
  logo_url: '',
  orden: '0',
};

export default function AdminEducacionPage() {
  const { t, i18n } = useTranslation();
  const lang = i18n.language?.slice(0, 2).toLowerCase() === 'en' ? 'en' : 'es';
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
      const data = await getEducaciones(undefined, signal);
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
        tipo: form.tipo,
        institucion: form.institucion.trim(),
        titulo: form.titulo.trim(),
        estado: form.estado,
        nota_estado: form.nota_estado || null,
        fecha_inicio: form.fecha_inicio || null,
        fecha_fin: form.fecha_fin || null,
        credencial_url: form.credencial_url || null,
        logo_url: form.logo_url || null,
        orden: form.orden === '' ? 0 : Number(form.orden),
      };
      if (editingId) {
        await updateEducacion(token, editingId, payload);
        setFeedback({ type: 'success', message: t('admin.education.updated') });
      } else {
        await createEducacion(token, payload);
        setFeedback({ type: 'success', message: t('admin.education.created') });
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
      await deleteEducacion(token, toDelete.id);
      if (editingId === toDelete.id) resetForm();
      setToDelete(null);
      setFeedback({ type: 'success', message: t('admin.education.deleted') });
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
        eyebrow={t('admin.education.eyebrow')}
        title={t('admin.education.title')}
        subtitle={t('admin.education.subtitle')}
      />

      <div className="space-y-8">
        <Card as="form" onSubmit={handleSubmit} padding="md" className="space-y-4 sm:p-6">
          <div className="flex items-center justify-between gap-2 border-b border-[var(--border)] pb-3">
            <h2 className="font-display text-base font-semibold tracking-[-0.02em] text-[var(--text-primary)]">
              {editingId ? t('admin.education.editItem') : t('admin.education.newItem')}
            </h2>
            {editingId && (
              <Button variant="ghost" size="sm" onClick={resetForm}>
                {t('admin.education.cancelEdit')}
              </Button>
            )}
          </div>

          <FeedbackBanner
            type={feedback?.type}
            message={feedback?.message}
            onClose={() => setFeedback(null)}
          />

          <div className="grid gap-4 sm:grid-cols-3">
            <FormField htmlFor="edu-type" label={t('admin.education.type')} required>
              <Select
                id="edu-type"
                value={form.tipo}
                onChange={(e) => setForm((p) => ({ ...p, tipo: e.target.value }))}
              >
                <option value="certificacion">{t('eduTypes.certificacion')}</option>
                <option value="educacion">{t('eduTypes.educacion')}</option>
              </Select>
            </FormField>

            <FormField htmlFor="edu-inst" label={t('admin.education.institution')} required>
              <Input
                id="edu-inst"
                type="text"
                required
                maxLength={200}
                value={form.institucion}
                onChange={(e) => setForm((p) => ({ ...p, institucion: e.target.value }))}
              />
            </FormField>

            <FormField htmlFor="edu-title" label={t('admin.education.degree')} required>
              <Input
                id="edu-title"
                type="text"
                required
                maxLength={200}
                value={form.titulo}
                onChange={(e) => setForm((p) => ({ ...p, titulo: e.target.value }))}
              />
            </FormField>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <FormField htmlFor="edu-state" label={t('admin.education.state')} required>
              <Select
                id="edu-state"
                value={form.estado}
                onChange={(e) => setForm((p) => ({ ...p, estado: e.target.value }))}
              >
                <option value="obtenido">{t('eduStates.obtenido')}</option>
                <option value="pendiente_titulacion">{t('eduStates.pendiente_titulacion')}</option>
                <option value="en_curso">{t('eduStates.en_curso')}</option>
              </Select>
            </FormField>

            <FormField htmlFor="edu-note" label={t('admin.education.stateNote')}>
              <Input
                id="edu-note"
                type="text"
                maxLength={300}
                value={form.nota_estado}
                onChange={(e) => setForm((p) => ({ ...p, nota_estado: e.target.value }))}
                placeholder={t('admin.education.stateNotePlaceholder')}
              />
            </FormField>
          </div>

          <div className="grid gap-4 sm:grid-cols-4">
            <FormField htmlFor="edu-start" label={t('admin.education.startDate')}>
              <Input
                id="edu-start"
                type="date"
                value={form.fecha_inicio}
                onChange={(e) => setForm((p) => ({ ...p, fecha_inicio: e.target.value }))}
              />
            </FormField>

            <FormField htmlFor="edu-end" label={t('admin.education.endDate')}>
              <Input
                id="edu-end"
                type="date"
                value={form.fecha_fin}
                onChange={(e) => setForm((p) => ({ ...p, fecha_fin: e.target.value }))}
              />
            </FormField>

            <FormField htmlFor="edu-order" label={t('admin.education.order')}>
              <Input
                id="edu-order"
                type="number"
                min={0}
                max={9999}
                value={form.orden}
                onChange={(e) => setForm((p) => ({ ...p, orden: e.target.value }))}
              />
            </FormField>

            <FormField htmlFor="edu-url" label={t('admin.education.credentialUrl')}>
              <Input
                id="edu-url"
                type="url"
                value={form.credencial_url}
                onChange={(e) => setForm((p) => ({ ...p, credencial_url: e.target.value }))}
                placeholder="https://..."
              />
            </FormField>
          </div>

          <FileUploadField
            label={t('admin.education.logo')}
            value={form.logo_url}
            onChange={(url) => setForm((p) => ({ ...p, logo_url: url }))}
            token={token}
            carpeta="educacion"
          />

          <div className="flex justify-end border-t border-[var(--border)] pt-4">
            <Button type="submit" variant="primary" size="md" disabled={saving}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>
                {saving
                  ? t('common.saving')
                  : editingId
                  ? t('admin.education.saveBtn')
                  : t('admin.education.addBtn')}
              </span>
            </Button>
          </div>
        </Card>

        {loading ? (
          <LoadingState label={t('admin.education.loading')} />
        ) : error ? (
          <ErrorState message={error} onRetry={() => loadItems()} />
        ) : items.length === 0 ? (
          <EmptyState
            title={t('admin.education.emptyTitle')}
            description={t('admin.education.emptyDesc')}
          />
        ) : (
          <DataList>
            {items.map((item) => (
              <DataRow key={item.id}>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="accent">
                      {t(`eduTypes.${item.tipo}`, { defaultValue: item.tipo })}
                    </Badge>
                    {item.estado && (
                      <Badge
                        variant={
                          item.estado === 'obtenido'
                            ? 'gold'
                            : item.estado === 'en_curso'
                            ? 'accent'
                            : 'outline'
                        }
                      >
                        {t(`eduStates.${item.estado}`, { defaultValue: item.estado })}
                      </Badge>
                    )}
                    <span className="font-mono text-xs text-[var(--text-muted)]">
                      {formatRangoFechas(item.fecha_inicio, item.fecha_fin, lang)}
                    </span>
                  </div>
                  <p className="mt-1.5 text-sm font-semibold text-[var(--text-primary)]">
                    {item.titulo}
                  </p>
                  <p className="text-xs text-[var(--text-secondary)]">{item.institucion}</p>
                  {item.nota_estado && (
                    <p className="mt-1 text-xs text-[var(--text-muted)]">{item.nota_estado}</p>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <Button
                    variant="secondary"
                    size="icon"
                    aria-label={`${t('common.edit')} ${item.titulo}`}
                    onClick={() => {
                      setEditingId(item.id);
                      setForm({
                        tipo: item.tipo,
                        institucion: item.institucion,
                        titulo: item.titulo,
                        estado: item.estado || 'obtenido',
                        nota_estado: item.nota_estado || '',
                        fecha_inicio: item.fecha_inicio || '',
                        fecha_fin: item.fecha_fin || '',
                        credencial_url: item.credencial_url || '',
                        logo_url: item.logo_url || '',
                        orden: item.orden ?? 0,
                      });
                      setFeedback(null);
                    }}
                  >
                    <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                  </Button>
                  <Button
                    variant="dangerOutline"
                    size="icon"
                    aria-label={`${t('common.delete')} ${item.titulo}`}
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
        title={t('admin.education.deleteTitle')}
        description={t('admin.education.deleteDesc', { title: toDelete?.titulo })}
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setToDelete(null)}
      />
    </div>
  );
}
