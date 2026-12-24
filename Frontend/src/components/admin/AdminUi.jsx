import { useRef, useState } from 'react';
import { AlertTriangle, Upload } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { uploadCvPdf, uploadImagen } from '../../lib/api.js';
import { optimizeImageBeforeUpload } from '../../lib/imageOptimize.js';
import { Alert } from '../ui/Alert.jsx';
import { Button, getButtonClasses } from '../ui/Button.jsx';
import {
  FormField,
  Input,
  inputBaseClass,
  selectBaseClass,
  textareaBaseClass,
} from '../ui/FormControls.jsx';
import { Modal } from '../ui/Modal.jsx';

export const inputClass = inputBaseClass;
export const selectClass = selectBaseClass;
export const textareaClass = textareaBaseClass;

export const adminPrimaryBtnClass = getButtonClasses('primary', 'md');
export const adminSecondaryBtnClass = getButtonClasses('secondary', 'sm');

export { FormField };

export function FeedbackBanner({ type = 'success', message, onClose }) {
  const { t } = useTranslation();
  return (
    <Alert
      variant={type === 'error' ? 'error' : 'success'}
      message={message}
      onClose={onClose}
      closeLabel={t('common.closeNotification')}
    />
  );
}

export function ConfirmDeleteModal({
  open,
  title,
  description,
  loading = false,
  onConfirm,
  onCancel,
}) {
  const { t } = useTranslation();

  return (
    <Modal
      open={open}
      onClose={onCancel}
      disableClose={loading}
      size="sm"
      title={title ?? t('common.confirmDeleteTitle')}
      description={description ?? t('common.confirmDeleteDesc')}
      closeLabel={t('common.close')}
      icon={<AlertTriangle className="h-5 w-5 text-[var(--danger)]" aria-hidden="true" />}
      footer={
        <>
          <Button variant="secondary" size="md" disabled={loading} onClick={onCancel}>
            {t('common.cancel')}
          </Button>
          <Button variant="danger" size="md" disabled={loading} onClick={onConfirm}>
            {loading ? t('common.deleting') : t('common.confirmDeleteAction')}
          </Button>
        </>
      }
    >
      <p className="sr-only">{description ?? t('common.confirmDeleteDesc')}</p>
    </Modal>
  );
}

export function FileUploadField({
  label,
  value,
  onChange,
  token,
  carpeta = 'general',
  isPdf = false,
  required = false,
  placeholder = 'https://...',
}) {
  const { t } = useTranslation();
  const inputRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState(null);

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setUploading(true);
    setUploadError(null);
    try {
      let res;
      if (isPdf) {
        res = await uploadCvPdf(token, file);
      } else {
        const optimizedFile = await optimizeImageBeforeUpload(file, carpeta);
        res = await uploadImagen(token, optimizedFile, carpeta);
      }
      onChange(res.url);
    } catch (err) {
      setUploadError(err.message || t('common.uploadError'));
    } finally {
      setUploading(false);
    }
  };

  return (
    <FormField label={label} required={required} error={uploadError}>
      <div className="flex flex-col gap-2 sm:flex-row">
        <Input
          type="url"
          value={value || ''}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
        />
        <input
          ref={inputRef}
          type="file"
          accept={isPdf ? 'application/pdf,.pdf' : 'image/jpeg,image/png,image/webp,image/gif'}
          onChange={handleFileChange}
          className="hidden"
        />
        <Button
          variant="secondary"
          size="md"
          disabled={uploading}
          onClick={() => inputRef.current?.click()}
          className="shrink-0"
        >
          <Upload className="h-3.5 w-3.5 text-[var(--accent-text)]" aria-hidden="true" />
          <span>
            {uploading
              ? t('common.uploading')
              : isPdf
              ? t('common.uploadPdf')
              : t('common.uploadImage')}
          </span>
        </Button>
      </div>

      {!isPdf && value && (
        <div className="mt-2.5 flex items-center gap-3">
          <img
            src={value}
            alt={t('common.previewAlt')}
            className="h-12 w-12 rounded-[3px] border border-[var(--border)] bg-[var(--surface-subtle)] object-cover"
          />
          <span className="truncate font-mono text-xs text-[var(--text-muted)]">{value}</span>
        </div>
      )}
    </FormField>
  );
}
