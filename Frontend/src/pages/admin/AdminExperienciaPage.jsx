import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../context/AuthContext.jsx';
import {
  createExperiencia,
  deleteExperiencia,
  getExperiencias,
  getTecnologias,
  updateExperiencia,
} from '../../lib/api.js';
import { formatRangoFechas } from '../../lib/format.js';
import { ConfirmDeleteModal, FeedbackBanner } from '../../components/admin/AdminUi.jsx';
import { Badge } from '../../components/ui/Badge.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { Card } from '../../components/ui/Card.jsx';
import { DataList, DataRow } from '../../components/ui/DataTable.jsx';
import { FilterButton } from '../../components/ui/FilterButton.jsx';
import { FormField, Input, Select, Textarea } from '../../components/ui/FormControls.jsx';
import {
  EmptyState,
  ErrorState,
  LoadingState,
  PageHeader,
} from '../../components/ui/StateViews.jsx';

const EMPTY_FORM = {
  empresa_o_proyecto: '',
  rol: '',
  tipo: 'universidad',
  fecha_inicio: '',
  fecha_fin: '',
  orden: '0',
  descripcion: '',
  logros: '',
  tecnologia_ids: [],
};

export default function AdminExperienciaPage() {
  const { t, i18n } = useTranslation();
  const lang = i18n.language?.slice(0, 2).toLowerCase() === 'en' ? 'en' : 'es';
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
        ? prev.tecnologia_ids.filter((item) => item !== id)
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
        setFeedback({ type: 'success', message: t('admin.experience.updated') });
      } else {
        await createExperiencia(token, payload);
        setFeedback({ type: 'success', message: t('admin.experience.created') });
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
      setFeedback({ type: 'success', message: t('admin.experience.deleted') });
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
        eyebrow={t('admin.experience.eyebrow')}
        title={t('admin.experience.title')}
        subtitle={t('admin.experience.subtitle')}
      />

      <div className="space-y-8">
        <Card as="form" onSubmit={handleSubmit} padding="md" className="space-y-4 sm:p-6">
          <div className="flex items-center justify-between gap-2 border-b border-[var(--border)] pb-3">
            <h2 className="font-display text-base font-semibold tracking-[-0.02em] text-[var(--text-primary)]">
              {editingId ? t('admin.experience.editItem') : t('admin.experience.newItem')}
            </h2>
            {editingId && (
              <Button variant="ghost" size="sm" onClick={resetForm}>
                {t('admin.experience.cancelEdit')}
              </Button>
            )}
          </div>

          <FeedbackBanner
            type={feedback?.type}
            message={feedback?.message}
            onClose={() => setFeedback(null)}
          />

          <div className="grid gap-4 sm:grid-cols-3">
            <FormField htmlFor="exp-company" label={t('admin.experience.company')} required>
              <Input
                id="exp-company"
                type="text"
                required
                maxLength={200}
                value={form.empresa_o_proyecto}
                onChange={(e) => setForm((p) => ({ ...p, empresa_o_proyecto: e.target.value }))}
              />
            </FormField>

            <FormField htmlFor="exp-role" label={t('admin.experience.role')} required>
              <Input
                id="exp-role"
                type="text"
                required
                maxLength={150}
                value={form.rol}
                onChange={(e) => setForm((p) => ({ ...p, rol: e.target.value }))}
              />
            </FormField>

            <FormField htmlFor="exp-type" label={t('admin.experience.type')} required>
              <Select
                id="exp-type"
                value={form.tipo}
                onChange={(e) => setForm((p) => ({ ...p, tipo: e.target.value }))}
              >
                <option value="laboral">{t('expTypes.laboral')}</option>
                <option value="freelance">{t('expTypes.freelance')}</option>
                <option value="universidad">{t('expTypes.universidad')}</option>
              </Select>
            </FormField>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <FormField htmlFor="exp-start" label={t('admin.experience.startDate')} required>
              <Input
                id="exp-start"
                type="date"
                required
                value={form.fecha_inicio}
                onChange={(e) => setForm((p) => ({ ...p, fecha_inicio: e.target.value }))}
              />
            </FormField>

            <FormField
              htmlFor="exp-end"
              label={t('admin.experience.endDate')}
              hint={t('admin.experience.endDateHint')}
            >
              <Input
                id="exp-end"
                type="date"
                value={form.fecha_fin}
                onChange={(e) => setForm((p) => ({ ...p, fecha_fin: e.target.value }))}
              />
            </FormField>

            <FormField htmlFor="exp-order" label={t('admin.experience.order')}>
              <Input
                id="exp-order"
                type="number"
                min={0}
                max={9999}
                value={form.orden}
                onChange={(e) => setForm((p) => ({ ...p, orden: e.target.value }))}
              />
            </FormField>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <FormField htmlFor="exp-desc" label={t('admin.experience.description')}>
              <Textarea
                id="exp-desc"
                rows={4}
                value={form.descripcion}
                onChange={(e) => setForm((p) => ({ ...p, descripcion: e.target.value }))}
              />
            </FormField>

            <FormField htmlFor="exp-ach" label={t('admin.experience.achievements')}>
              <Textarea
                id="exp-ach"
                rows={4}
                value={form.logros}
                onChange={(e) => setForm((p) => ({ ...p, logros: e.target.value }))}
              />
            </FormField>
          </div>

          <FormField label={t('admin.experience.associatedTechs')}>
            {tecnologias.length === 0 ? (
              <div className="rounded-[2px] border border-[var(--border)] bg-[var(--bg)] px-4 py-3 text-xs text-[var(--text-secondary)]">
                {t('admin.noTechsPrefix')}{' '}
                <Link
                  to="/admin/tecnologias"
                  className="font-medium text-[var(--accent-text)] underline"
                >
                  {t('admin.goToTechs')}
                </Link>
                .
              </div>
            ) : (
              <div className="flex flex-wrap gap-2 rounded-[2px] border border-[var(--border)] bg-[var(--bg)] p-3">
                {tecnologias.map((tec) => (
                  <FilterButton
                    key={tec.id}
                    variant="subtle"
                    active={form.tecnologia_ids.includes(tec.id)}
                    onClick={() => toggleTec(tec.id)}
                  >
                    {tec.nombre}
                  </FilterButton>
                ))}
              </div>
            )}
          </FormField>

          <div className="flex justify-end border-t border-[var(--border)] pt-4">
            <Button type="submit" variant="primary" size="md" disabled={saving}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>
                {saving
                  ? t('common.saving')
                  : editingId
                  ? t('admin.experience.saveBtn')
                  : t('admin.experience.addBtn')}
              </span>
            </Button>
          </div>
        </Card>

        {loading ? (
          <LoadingState label={t('admin.experience.loading')} />
        ) : error ? (
          <ErrorState message={error} onRetry={() => loadAll()} />
        ) : items.length === 0 ? (
          <EmptyState
            title={t('admin.experience.emptyTitle')}
            description={t('admin.experience.emptyDesc')}
          />
        ) : (
          <DataList>
            {items.map((item) => (
              <DataRow key={item.id}>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge
                      variant={
                        item.tipo === 'freelance' || item.tipo === 'laboral' ? 'gold' : 'accent'
                      }
                    >
                      {t(`expTypes.${item.tipo}`, { defaultValue: item.tipo })}
                    </Badge>
                    <span className="font-mono text-xs text-[var(--text-muted)]">
                      {formatRangoFechas(item.fecha_inicio, item.fecha_fin, lang)}
                    </span>
                  </div>
                  <p className="mt-1.5 text-sm font-semibold text-[var(--text-primary)]">
                    {item.rol}{' '}
                    <span className="font-normal text-[var(--text-secondary)]">
                      — {item.empresa_o_proyecto}
                    </span>
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <Button
                    variant="secondary"
                    size="icon"
                    aria-label={`${t('common.edit')} ${item.rol}`}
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
                        tecnologia_ids: (item.tecnologias || []).map((tec) => tec.id),
                      });
                      setFeedback(null);
                    }}
                  >
                    <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                  </Button>
                  <Button
                    variant="dangerOutline"
                    size="icon"
                    aria-label={`${t('common.delete')} ${item.rol}`}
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
        title={t('admin.experience.deleteTitle')}
        description={t('admin.experience.deleteDesc', {
          role: toDelete?.rol,
          company: toDelete?.empresa_o_proyecto,
        })}
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setToDelete(null)}
      />
    </div>
  );
}
