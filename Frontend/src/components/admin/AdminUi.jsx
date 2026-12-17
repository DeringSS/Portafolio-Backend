import { useEffect, useRef, useState } from 'react';
import { AlertTriangle, CheckCircle2, ShieldAlert, Upload, X } from 'lucide-react';
import { uploadCvPdf, uploadImagen } from '../../lib/api.js';
import { optimizeImageBeforeUpload } from '../../lib/imageOptimize.js';

export const inputClass =
  'w-full rounded-md border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2 text-sm text-[var(--text-primary)] placeholder-[var(--text-muted)] transition-colors focus:border-[var(--gold-border-strong)] focus:ring-2 focus:ring-[var(--gold-soft)] focus:outline-none';

export const selectClass =
  'w-full rounded-md border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2 text-sm text-[var(--text-primary)] transition-colors focus:border-[var(--gold-border-strong)] focus:ring-2 focus:ring-[var(--gold-soft)] focus:outline-none';

export const textareaClass =
  'w-full resize-y rounded-md border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] placeholder-[var(--text-muted)] transition-colors focus:border-[var(--gold-border-strong)] focus:ring-2 focus:ring-[var(--gold-soft)] focus:outline-none';

export const adminPrimaryBtnClass =
  'cta-primary-glow inline-flex items-center justify-center gap-2 rounded-md border border-white/15 px-4 py-2 text-sm font-medium text-[var(--cta-text)] transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-60';

export const adminSecondaryBtnClass =
  'inline-flex items-center justify-center gap-2 rounded-md border border-[var(--border-strong)] bg-[var(--surface-elevated)] px-3.5 py-2 text-xs font-medium text-[var(--text-primary)] transition-all duration-200 hover:border-[var(--gold-border-strong)] hover:bg-[var(--surface-subtle)] hover:text-[var(--gold-text)] disabled:cursor-not-allowed disabled:opacity-60';

export function FormField({ label, required, hint, children }) {
  return (
    <div>
      <label className="mb-1.5 block text-xs font-medium tracking-wide text-[var(--text-primary)]">
        {label} {required && <span className="text-[var(--danger)]">*</span>}
      </label>
      {children}
      {hint && <p className="mt-1 font-mono text-[11px] text-[var(--text-muted)]">{hint}</p>}
    </div>
  );
}

export function FeedbackBanner({ type = 'success', message, onClose }) {
  if (!message) return null;
  const isError = type === 'error';

  return (
    <div
      role={isError ? 'alert' : 'status'}
      className={`flex items-start justify-between gap-3 rounded-md border px-4 py-3 text-sm ${
        isError
          ? 'border-[var(--danger-border)] bg-[var(--danger-soft)] text-[var(--text-primary)]'
          : 'border-[var(--success-border)] bg-[var(--success-soft)] text-[var(--text-primary)]'
      }`}
    >
      <div className="flex items-start gap-2.5">
        {isError ? (
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[var(--danger)]" aria-hidden="true" />
        ) : (
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--success)]" aria-hidden="true" />
        )}
        <span>{message}</span>
      </div>
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar notificación"
          className="text-[var(--text-muted)] transition-colors hover:text-[var(--text-primary)]"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      )}
    </div>
  );
}

export function ConfirmDeleteModal({
  open,
  title = 'Confirmar eliminación',
  description = 'Esta acción no se puede deshacer.',
  loading = false,
  onConfirm,
  onCancel,
}) {
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape' && !loading) onCancel();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, loading, onCancel]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-delete-title"
    >
      <div className="card-elevated w-full max-w-md overflow-hidden rounded-lg border border-[var(--border)] shadow-2xl">
        <div
          className="h-[2px] w-full bg-gradient-to-r from-[var(--danger)] via-[var(--gold)] to-transparent"
          aria-hidden="true"
        />
        <div className="p-6">
          <div className="flex items-center gap-3 text-[var(--danger)]">
            <AlertTriangle className="h-5 w-5 shrink-0" aria-hidden="true" />
            <h3
              id="confirm-delete-title"
              className="text-lg font-semibold tracking-[-0.02em] text-[var(--text-primary)]"
            >
              {title}
            </h3>
          </div>

          <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">{description}</p>

          <div className="mt-6 flex items-center justify-end gap-3">
            <button
              type="button"
              disabled={loading}
              onClick={onCancel}
              className="rounded-md border border-[var(--border-strong)] bg-transparent px-4 py-2 text-sm font-medium text-[var(--text-secondary)] transition-colors hover:bg-[var(--surface-subtle)] hover:text-[var(--text-primary)] disabled:opacity-50"
            >
              Cancelar
            </button>
            <button
              type="button"
              disabled={loading}
              onClick={onConfirm}
              className="rounded-md bg-[var(--danger)] px-4 py-2 text-sm font-medium text-white transition-opacity hover:opacity-90 disabled:opacity-60"
            >
              {loading ? 'Eliminando...' : 'Sí, eliminar'}
            </button>
          </div>
        </div>
      </div>
    </div>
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
      setUploadError(err.message || 'No se pudo subir el archivo');
    } finally {
      setUploading(false);
    }
  };

  return (
    <FormField label={label} required={required}>
      <div className="flex flex-col gap-2 sm:flex-row">
        <input
          type="url"
          value={value || ''}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className={inputClass}
        />
        <input
          ref={inputRef}
          type="file"
          accept={isPdf ? 'application/pdf,.pdf' : 'image/jpeg,image/png,image/webp,image/gif'}
          onChange={handleFileChange}
          className="hidden"
        />
        <button
          type="button"
          disabled={uploading}
          onClick={() => inputRef.current?.click()}
          className={`${adminSecondaryBtnClass} shrink-0`}
        >
          <Upload className="h-3.5 w-3.5 text-[var(--gold-text)]" aria-hidden="true" />
          <span>{uploading ? 'Subiendo...' : isPdf ? 'Subir PDF' : 'Subir imagen'}</span>
        </button>
      </div>

      {uploadError && <p className="mt-1.5 text-xs text-[var(--danger)]">{uploadError}</p>}

      {!isPdf && value && (
        <div className="mt-2 flex items-center gap-3">
          <img
            src={value}
            alt="Vista previa"
            className="h-12 w-12 rounded-md border border-[var(--border)] bg-[var(--bg)] object-cover"
          />
          <span className="truncate font-mono text-xs text-[var(--text-muted)]">{value}</span>
        </div>
      )}
    </FormField>
  );
}
